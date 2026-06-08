import { motion } from 'framer-motion';

export default function LoadingScreen({ text = "Loading your space..." }) {
  return (
    <div className="loading-screen-container">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      
      <div className="loading-content">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="loading-logo-wrapper"
        >
          <img src="/logo.png" alt="MindEase" className="loading-logo" />
        </motion.div>

        <div className="loading-bar-container">
          <motion.div 
            className="loading-bar-fill"
          />
        </div>
        
        <motion.p 
          className="loading-text"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          {text}
        </motion.p>
      </div>
    </div>
  );
}
