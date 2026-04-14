const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const { OAuth2Client } = require("google-auth-library")
const tokenBlacklistModel = require("../models/blacklist.model")

const JWT_SECRET = process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

function getUniqueUsername(baseValue) {
    const base = (baseValue || "user").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 18)
    const suffix = Math.random().toString(36).slice(2, 8)
    return `${base || "user"}_${suffix}`
}

function signAuthToken(user) {
    return jwt.sign(
        { id: user._id, username: user.username },
        JWT_SECRET,
        { expiresIn: "1d" }
    )
}

/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the request body
 * @access Public
 */
async function registerUserController(req, res) {

    const { username, email, password } = req.body

    if (!username || !email || !password) {
        return res.status(400).json({
            message: "Please provide username, email and password"
        })
    }

    const isUserAlreadyExists = await userModel.findOne({
        $or: [{ username }, { email }]
    })

    if (isUserAlreadyExists) {
        return res.status(400).json({
            message: "Account already exists with this email address or username"
        })
    }

    const hash = await bcrypt.hash(password, 10)

    const user = await userModel.create({
        username,
        email,
        password: hash
    })

    const token = signAuthToken(user)

    res.cookie("token", token)


    res.status(201).json({
        message: "User registered successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })

}


/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */
async function loginUserController(req, res) {

    const { email, password } = req.body

    const user = await userModel.findOne({ email })

    if (!user) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    if (user.authProvider === "google") {
        return res.status(400).json({
            message: "This account uses Google sign-in. Please continue with Google."
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const token = signAuthToken(user)

    res.cookie("token", token)
    res.status(200).json({
        message: "User loggedIn successfully.",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

/**
 * @name googleClientIdController
 * @description returns Google OAuth client id for frontend initialization.
 * @access public
 */
function googleClientIdController(req, res) {
    res.status(200).json({
        clientId: process.env.GOOGLE_CLIENT_ID || ""
    })
}

/**
 * @name googleLoginController
 * @description login/register user via Google ID token.
 * @access public
 */
async function googleLoginController(req, res) {
    const { credential } = req.body

    if (!credential) {
        return res.status(400).json({
            message: "Missing Google credential token"
        })
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
        return res.status(500).json({
            message: "GOOGLE_CLIENT_ID is not configured"
        })
    }

    const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID
    })

    const payload = ticket.getPayload()

    if (!payload?.email || !payload?.email_verified) {
        return res.status(400).json({
            message: "Google account email is not verified"
        })
    }

    let user = await userModel.findOne({ email: payload.email })

    if (!user) {
        user = await userModel.create({
            username: getUniqueUsername(payload.name || payload.email.split("@")[0]),
            email: payload.email,
            authProvider: "google",
            googleId: payload.sub
        })
    } else if (!user.googleId) {
        user.googleId = payload.sub
        if (!user.authProvider) {
            user.authProvider = "local"
        }
        await user.save()
    }

    const token = signAuthToken(user)
    res.cookie("token", token)

    return res.status(200).json({
        message: "Google login successful",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}


/**
 * @name logoutUserController
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
async function logoutUserController(req, res) {
    const token = req.cookies.token

    if (token) {
        await tokenBlacklistModel.create({ token })
    }

    res.clearCookie("token")

    res.status(200).json({
        message: "User logged out successfully"
    })
}

/**
 * @name getMeController
 * @description get the current logged in user details.
 * @access private
 */
async function getMeController(req, res) {

    const user = await userModel.findById(req.user.id)



    res.status(200).json({
        message: "User details fetched successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })

}



module.exports = {
    registerUserController,
    loginUserController,
    googleClientIdController,
    googleLoginController,
    logoutUserController,
    getMeController
}