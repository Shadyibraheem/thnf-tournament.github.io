import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2 } from 'lucide-react';

const ScorerInput = ({ scorer, onUpdate, onRemove, players }) => (
  <div className="flex gap-2 items-center bg-black/20 p-2 rounded-md">
    <select
      value={scorer.player}
      onChange={(e) => onUpdate('player', e.target.value)}
      className="text-xs px-2 py-1 rounded text-black flex-1 bg-white/90 border-gray-300 focus:ring-2 focus:ring-blue-500"
    >
      <option value="">Select Player</option>
      {players.map(player => (
        <option key={player} value={player}>{player}</option>
      ))}
    </select>
    <div className="flex items-center gap-1">
      <span className="text-white text-xs">G:</span>
      <Input
        type="number"
        value={scorer.goals}
        onChange={(e) => onUpdate('goals', parseInt(e.target.value, 10) || 1)}
        className="w-12 h-7 text-xs text-center text-black"
        min="1"
      />
    </div>
    <Button
      size="sm"
      variant="destructive"
      onClick={onRemove}
      className="h-7 w-7 p-0"
    >
      <Trash2 className="h-3 w-3" />
    </Button>
  </div>
);

export default ScorerInput;