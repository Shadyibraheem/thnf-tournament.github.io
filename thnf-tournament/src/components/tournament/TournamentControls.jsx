import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CalendarPlus, History, Users } from 'lucide-react';

const TournamentControls = ({ createNewTournament, archivedTournaments, loadTournament, currentTournamentId }) => {
  const [numTeams, setNumTeams] = useState(3);

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 shadow-2xl flex flex-col md:flex-row items-center justify-center gap-4 flex-wrap">
      <div className="flex items-center gap-2">
        <label htmlFor="numTeams" className="flex items-center text-white font-semibold">
          <Users className="mr-2 h-5 w-5" /> Teams:
        </label>
        <select
          id="numTeams"
          value={numTeams}
          onChange={(e) => setNumTeams(Number(e.target.value))}
          className="bg-white/90 text-black rounded-md px-3 py-2"
        >
          <option value={3}>3 Teams</option>
          <option value={4}>4 Teams</option>
        </select>
      </div>

      <Button onClick={() => createNewTournament(numTeams)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold">
        <CalendarPlus className="mr-2 h-4 w-4" />
        Create Today's Tournament
      </Button>
      
      <div className="flex items-center gap-2 w-full md:w-auto">
        <History className="h-5 w-5 text-white" />
        <span className="text-white font-semibold">Past Games:</span>
        <select
          value={currentTournamentId || ''}
          onChange={(e) => loadTournament(e.target.value)}
          className="bg-white/90 text-black placeholder:text-gray-500 rounded-md px-3 py-2 w-full md:w-auto"
        >
          {archivedTournaments.map(tourney => (
            <option key={tourney.id} value={tourney.id}>
              {new Date(tourney.tournament_date + 'T00:00:00').toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric'
              })} ({tourney.num_teams || 3} teams)
            </option>
          ))}
          {archivedTournaments.length === 0 && <option disabled>No past games found</option>}
        </select>
      </div>
    </div>
  );
};

export default TournamentControls;