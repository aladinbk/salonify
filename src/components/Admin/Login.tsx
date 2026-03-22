import React, { useState, useEffect } from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../../firebase';
import { Scissors, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { testConnection } from '../../services/salonService';

const Login: React.FC = () => {
  const [error, setError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [connectionError, setConnectionError] = useState(false);
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      navigate('/admin');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        await testConnection();
      } catch (err) {
        setConnectionError(true);
      }
    };
    checkConnection();
  }, []);

  const handleGoogleLogin = async (useRedirect = false) => {
    console.log("Login button clicked, useRedirect:", useRedirect);
    setError('');
    setIsLoggingIn(true);
    const provider = new GoogleAuthProvider();
    
    try {
      if (useRedirect) {
        console.log("Starting signInWithRedirect...");
        const { signInWithRedirect } = await import('firebase/auth');
        await signInWithRedirect(auth, provider);
      } else {
        console.log("Starting signInWithPopup...");
        const result = await signInWithPopup(auth, provider);
        console.log("Login success:", result.user.email);
        navigate('/admin');
      }
    } catch (err: any) {
      console.error("Login error details:", err);
      if (err.code === 'auth/popup-blocked') {
        setError("Le popup a été bloqué par votre navigateur. Cliquez sur le bouton ci-dessous pour utiliser la redirection.");
      } else if (err.code === 'auth/cancelled-popup-request') {
        setError("La demande de popup a été annulée.");
      } else if (err.code === 'auth/unauthorized-domain') {
        setError("Ce domaine n'est pas autorisé dans la console Firebase. Veuillez ajouter " + window.location.hostname + " aux domaines autorisés.");
      } else if (err.code === 'auth/internal-error' && err.message.includes('popup')) {
        setError("Une erreur interne est survenue avec le popup. Essayez d'utiliser la redirection.");
      } else {
        setError("Erreur de connexion : " + err.message);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-white">Chargement...</div>;

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-[2.5rem] p-12 text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />
        
        <div className="w-20 h-20 bg-gold-gradient rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-gold-500/20">
          <Scissors className="text-white" size={40} />
        </div>
        <h1 className="text-4xl font-bold text-gold-gradient mb-3 tracking-tighter">Salonify Admin</h1>
        <p className="text-zinc-500 mb-12 text-sm uppercase tracking-[0.2em]">Expérience Premium</p>

        {connectionError && (
          <div className="bg-gold-500/10 border border-gold-500/20 text-gold-400 p-5 rounded-2xl mb-8 text-xs flex items-start gap-4 text-left backdrop-blur-sm">
            <AlertCircle className="shrink-0 mt-0.5" size={20} />
            <p className="leading-relaxed">Attention : Problème de connexion à Firebase détecté. Vérifiez votre configuration.</p>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-5 rounded-2xl mb-8 text-xs text-left backdrop-blur-sm">
            {error}
            {(error.includes("popup") || error.includes("interne")) && (
              <button 
                onClick={() => {
                  console.log("Fallback redirect button clicked");
                  handleGoogleLogin(true);
                }}
                className="mt-4 w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl transition-all text-[10px] uppercase tracking-widest"
              >
                Utiliser la redirection
              </button>
            )}
          </div>
        )}

        <div className="space-y-4 relative z-10">
          <button 
            onClick={() => {
              console.log("Main login button clicked");
              handleGoogleLogin(false);
            }}
            disabled={isLoggingIn}
            className="w-full bg-white text-black font-bold py-5 rounded-2xl flex items-center justify-center gap-4 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 shadow-xl shadow-white/5 cursor-pointer"
          >
            {isLoggingIn ? (
              <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-6 h-6" />
            )}
            <span className="text-sm uppercase tracking-widest">{isLoggingIn ? 'Connexion...' : 'Continuer avec Google'}</span>
          </button>

          <button 
            onClick={() => {
              console.log("Secondary redirect button clicked");
              handleGoogleLogin(true);
            }}
            disabled={isLoggingIn}
            className="w-full bg-white/5 border border-white/10 text-zinc-400 font-medium py-4 rounded-2xl flex items-center justify-center gap-4 hover:bg-white/10 transition-all text-xs uppercase tracking-widest cursor-pointer"
          >
            Problème avec le popup ? Utiliser la redirection
          </button>
        </div>

        <div className="mt-12 space-y-6">
          <p className="text-[10px] text-zinc-600 uppercase tracking-[0.2em] leading-relaxed">
            En vous connectant, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
          </p>
          <div className="pt-8 border-t border-white/5">
            <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] leading-relaxed">
              Note : Assurez-vous d'autoriser les popups et que le domaine <span className="text-gold-400 font-mono lowercase">{window.location.hostname}</span> est autorisé.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
