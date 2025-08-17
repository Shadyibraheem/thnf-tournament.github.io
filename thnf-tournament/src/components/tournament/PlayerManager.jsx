import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus } from 'lucide-react';

const PlayerManager = ({ onAddPlayer }) => {
  const [newPlayerName, setNewPlayerName] = useState('');

  const handleAddPlayer = () => {
    if (newPlayerName.trim()) {
      onAddPlayer(newPlayerName.trim());
      setNewPlayerName('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-xl p-6 shadow-2xl"
    >
      <h3 className="text-xl font-bold text-white mb-4 text-center">
        Manage Players
      </h3>
      <div className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
        <Input
          type="text"
          placeholder="Enter new player name"
          value={newPlayerName}
          onChange={(e) => setNewPlayerName(e.target.value)}
          className="bg-white/90 text-black placeholder:text-gray-500"
          onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
        />
        <Button onClick={handleAddPlayer} className="bg-green-600 hover:bg-green-700">
          <Plus className="h-4 w-4 mr-2" />
          Add Player
        </Button>
      </div>
    </motion.div>
  );
};

export default PlayerManager;