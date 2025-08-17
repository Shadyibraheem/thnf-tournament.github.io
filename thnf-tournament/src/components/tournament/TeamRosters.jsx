
import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TEAMS } from './constants';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

const PlayerAutocomplete = ({
  player,
  allPlayers,
  onPlayerSelect,
  index,
  teamName,
}) => {
  const [value, setValue] = useState(player || '');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setValue(player || '');
  }, [player]);

  const suggestions = allPlayers.filter(p =>
    p.toLowerCase().includes(value.toLowerCase()) && p !== value
  );

  const handleSelect = (selectedPlayer) => {
    setValue(selectedPlayer);
    onPlayerSelect(selectedPlayer);
    setShowSuggestions(false);
    
    // Move focus to the next input
    const nextInput = document.querySelector(`[data-team="${teamName}"][data-index="${index + 1}"]`);
    if (nextInput) {
      nextInput.focus();
    }
  };

  return (
    <div className="relative">
      <Input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setShowSuggestions(true)}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 100)}
        placeholder="Select or type..."
        className="w-full pr-3 py-2 rounded text-black bg-white/90 border-gray-300 focus:ring-2 focus:ring-blue-500"
        data-team={teamName}
        data-index={index}
      />
      {showSuggestions && value && suggestions.length > 0 && (
        <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-40 overflow-y-auto">
          {suggestions.map((p) => (
            <li
              key={p}
              className="px-3 py-2 text-black cursor-pointer hover:bg-gray-200"
              onMouseDown={() => handleSelect(p)}
            >
              {p}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const TeamRosterCard = ({ team, roster, allPlayers, onUpdateTeamRoster }) => {
  return (
    <div className={`${team.color} rounded-lg p-4 shadow-lg flex flex-col`}>
      <h3 className={`text-xl font-bold text-center mb-4 ${team.name === 'WHITE' ? 'text-black' : 'text-white'}`}>
        {team.name}
      </h3>
      <div className="space-y-2 flex-grow">
        {roster && roster.map((player, index) => (
          <PlayerAutocomplete
            key={index}
            player={player}
            allPlayers={allPlayers}
            onPlayerSelect={(selectedPlayer) => onUpdateTeamRoster(team.name, index, selectedPlayer)}
            index={index}
            teamName={team.name}
          />
        ))}
      </div>
    </div>
  );
};

const TeamRosters = ({ teamRosters, players, onUpdateTeamRoster, onClear, numTeams }) => {
  const teamsToDisplay = TEAMS.slice(0, numTeams);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-xl p-6 shadow-2xl"
    >
      <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 text-center">
        👥 THE TEAMS
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {teamsToDisplay.map(team => (
          <TeamRosterCard
            key={team.name}
            team={team}
            roster={teamRosters[team.name]}
            allPlayers={players}
            onUpdateTeamRoster={onUpdateTeamRoster}
          />
        ))}
      </div>
      <div className="flex justify-end mt-4">
        <Button variant="destructive" onClick={onClear}>
          <Trash2 className="mr-2 h-4 w-4" />
          Clear Teams
        </Button>
      </div>
    </motion.div>
  );
};

export default TeamRosters;
