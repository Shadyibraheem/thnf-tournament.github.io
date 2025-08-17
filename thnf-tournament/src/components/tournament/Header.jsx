import React from 'react';
import { motion } from 'framer-motion';

const Header = () => (
  <motion.div
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    className="text-center"
  >
    <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
      🎯 THE ThNF TOURNAMENT SCHEDULE
    </h1>
  </motion.div>
);

export default Header;