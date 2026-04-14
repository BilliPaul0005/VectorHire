import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'
import { getGoogleClientId } from '../services/auth.api'

const Login = () => {

    const { loading, handleLogin, handleGoogleLogin } = useAuth()
    const navigate = useNavigate()
    const googleBtnRef = useRef(null)

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        const loggedIn = await handleLogin({ email, password })
        if (loggedIn) {
            navigate('/')
        }
    }

    useEffect(() => {
        let cancelled = false

        const initializeGoogleButton = async () => {
            const config = await getGoogleClientId()
            const clientId = config?.clientId

            if (!clientId || cancelled) {
                return
            }

            const renderGoogleButton = () => {
                if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) {
                    return
                }

                window.google.accounts.id.initialize({
                    client_id: clientId,
                    callback: async ({ credential }) => {
                        const loggedIn = await handleGoogleLogin({ credential })
                        if (loggedIn) {
                            navigate('/')
                        }
                    }
                })

                googleBtnRef.current.innerHTML = ""
                window.google.accounts.id.renderButton(googleBtnRef.current, {
                    theme: "outline",
                    size: "large",
                    text: "continue_with",
                    width: 320
                })
            }

            const existingScript = document.getElementById("google-identity-script")
            if (existingScript) {
                renderGoogleButton()
                return
            }

            const script = document.createElement("script")
            script.id = "google-identity-script"
            script.src = "https://accounts.google.com/gsi/client"
            script.async = true
            script.defer = true
            script.onload = renderGoogleButton
            document.body.appendChild(script)
        }

        initializeGoogleButton()

        return () => {
            cancelled = true
        }
    }, [handleGoogleLogin, navigate])

    if (loading) {
        return (<main><h1>Loading.......</h1></main>)
    }


    return (
        <main>
            <div className="form-container">
                <h1>Login</h1>
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            onChange={(e) => { setEmail(e.target.value) }}
                            type="email" id="email" name='email' placeholder='Enter email address' />
                    </div>
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            onChange={(e) => { setPassword(e.target.value) }}
                            type="password" id="password" name='password' placeholder='Enter password' />
                    </div>
                    <button className='button primary-button' >Login</button>
                </form>

                <div className='oauth-separator'>or</div>
                <div ref={googleBtnRef} className='google-login-button'></div>

                <p>Don't have an account? <Link to={"/register"} >Register</Link> </p>
            </div>
        </main>
    )
}

export default Login