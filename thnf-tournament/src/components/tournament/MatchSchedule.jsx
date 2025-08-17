import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Save, Trash2 } from 'lucide-react';
import { TEAMS } from './constants';
import ScorerInput from './ScorerInput';

const getTeamInfo = (teamName) => {
  const team = TEAMS.find(t => t.name === teamName);
  return team || { color: 'bg-gray-500', textColor: 'text-gray-500' };
};

const MatchSchedule = ({ matches, teamRosters, onUpdateMatch, onAddScorer, onUpdateScorer, onRemoveScorer, onSave, onClear, tournamentDate, numTeams }) => {
  const formattedDate = tournamentDate ? new Date(tournamentDate + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  }) : 'Today';

  const availableTeams = TEAMS.slice(0, numTeams);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-xl p-4 md:p-6 shadow-2xl"
    >
      <div id="match-schedule-export" className="bg-slate-900/50 rounded-lg p-4">
        <div className="text-center mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white">
            ⚽ Match Schedule
          </h2>
          <p className="text-white/80 font-semibold">{formattedDate}</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th className="p-3 text-left min-w-[120px]">Time</th>
                <th className="p-3 text-center min-w-[120px]">Team A</th>
                <th className="p-3 text-center">⚽</th>
                <th className="p-3 text-center min-w-[120px]">Team B</th>
                <th className="p-3 text-center min-w-[120px]">Result</th>
                <th className="p-3 text-center min-w-[220px]">Scorers (A)</th>
                <th className="p-3 text-center min-w-[220px]">Scorers (B)</th>
              </tr>
            </thead>
            <tbody>
              {(matches || []).map((match) => {
                const teamAInfo = getTeamInfo(match.teamA);
                const teamBInfo = getTeamInfo(match.teamB);
                const teamAPlayers = teamRosters[match.teamA]?.filter(p => p) || [];
                const teamBPlayers = teamRosters[match.teamB]?.filter(p => p) || [];

                return (
                  <tr key={match.id} className="border-b border-gray-500/50">
                    <td className="p-2 md:p-3 bg-gray-200/80 text-black font-medium">{match.time}</td>
                    
                    <td className="p-2 md:p-3 text-center">
                      <select
                        value={match.teamA}
                        onChange={(e) => onUpdateMatch(match.id, 'teamA', e.target.value)}
                        className={`w-full px-3 py-1 rounded border-none font-bold ${teamAInfo.color} ${match.teamA === 'WHITE' ? 'text-black' : 'text-white'}`}
                      >
                        {availableTeams.map(team => <option key={team.name} value={team.name}>{team.name}</option>)}
                      </select>
                    </td>

                    <td className="p-2 md:p-3 text-center text-2xl">⚽</td>

                    <td className="p-2 md:p-3 text-center">
                      <select
                        value={match.teamB}
                        onChange={(e) => onUpdateMatch(match.id, 'teamB', e.target.value)}
                        className={`w-full px-3 py-1 rounded border-none font-bold ${teamBInfo.color} ${match.teamB === 'WHITE' ? 'text-black' : 'text-white'}`}
                      >
                        {availableTeams.map(team => <option key={team.name} value={team.name}>{team.name}</option>)}
                      </select>
                    </td>

                    <td className="p-2 md:p-3 text-center">
                      <div className="flex gap-1 justify-center items-center">
                        <Input type="number" value={match.scoreA} onChange={(e) => onUpdateMatch(match.id, 'scoreA', e.target.value)} className="w-12 h-8 text-center text-black" min="0" />
                        <span className="text-white font-bold">-</span>
                        <Input type="number" value={match.scoreB} onChange={(e) => onUpdateMatch(match.id, 'scoreB', e.target.value)} className="w-12 h-8 text-center text-black" min="0" />
                      </div>
                    </td>

                    <td className="p-2 md:p-3">
                      <div className="space-y-2">
                        {(match.scorersA || []).map((scorer, index) => (
                          <ScorerInput
                            key={index}
                            scorer={scorer}
                            players={teamAPlayers}
                            onUpdate={(field, value) => onUpdateScorer(match.id, 'A', index, field, value)}
                            onRemove={() => onRemoveScorer(match.id, 'A', index)}
                          />
                        ))}
                        <div className="flex gap-1">
                          <Button size="sm" onClick={() => onAddScorer(match.id, 'A')} className={`h-6 px-2 text-xs ${teamAInfo.color} hover:opacity-80 ${match.teamA === 'WHITE' ? 'text-black' : 'text-white'}`}>
                            <Plus className="h-3 w-3 mr-1" /> Add
                          </Button>
                          <Button size="sm" onClick={onSave} className="h-6 w-6 p-0 bg-green-600 hover:bg-green-700">
                            <Save className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </td>

                    <td className="p-2 md:p-3">
                      <div className="space-y-2">
                        {(match.scorersB || []).map((scorer, index) => (
                          <ScorerInput
                            key={index}
                            scorer={scorer}
                            players={teamBPlayers}
                            onUpdate={(field, value) => onUpdateScorer(match.id, 'B', index, field, value)}
                            onRemove={() => onRemoveScorer(match.id, 'B', index)}
                          />
                        ))}
                        <div className="flex gap-1">
                          <Button size="sm" onClick={() => onAddScorer(match.id, 'B')} className={`h-6 px-2 text-xs ${teamBInfo.color} hover:opacity-80 ${match.teamB === 'WHITE' ? 'text-black' : 'text-white'}`}>
                            <Plus className="h-3 w-3 mr-1" /> Add
                          </Button>
                          <Button size="sm" onClick={onSave} className="h-6 w-6 p-0 bg-green-600 hover:bg-green-700">
                            <Save className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
               {(!matches || matches.length === 0) && (
                  <tr>
                      <td colSpan="7" className="text-center p-8 text-white/70">
                          No matches for this date.
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex justify-end mt-4">
        <Button variant="destructive" onClick={onClear}>
          <Trash2 className="mr-2 h-4 w-4" />
          Clear Schedule
        </Button>
      </div>
    </motion.div>
  );
};

export default MatchSchedule;