
import React from 'react';
import { motion } from 'framer-motion';
import { TEAMS } from './constants';
import { Button } from '@/components/ui/button';
import { Save, CheckCircle, Download, Share2 } from 'lucide-react';
import { exportToPdf, shareData } from '@/lib/exportUtils';

const getTeamColor = (teamName) => {
  const team = TEAMS.find(t => t.name === teamName);
  return team ? team.color : 'bg-gray-500';
};

const FinalTable = ({ finalTable, onArchive, isArchived, tournamentDate, teamRosters, matches }) => {
  const sortedTable = Object.entries(finalTable)
    .sort(([,a], [,b]) => {
      if (b.PTS !== a.PTS) return b.PTS - a.PTS;
      const goalDiffA = a.GF - a.GA;
      const goalDiffB = b.GF - b.GA;
      if (goalDiffB !== goalDiffA) return goalDiffB - goalDiffA;
      return b.GF - a.GF;
    });

  const formattedDate = tournamentDate ? new Date(tournamentDate + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Today';
  const shareTitle = `Tournament Results - ${formattedDate}`;
  const shareText = `Here are the results for the tournament on ${formattedDate}.`;

  const handleExport = () => {
    exportToPdf(
      `tournament-results-${tournamentDate}.pdf`,
      tournamentDate,
      teamRosters,
      matches,
      finalTable
    );
  };

  const handleShare = () => {
    const exportContainer = document.getElementById('pdf-export-container');
    if (!exportContainer) return;
    shareData(exportContainer, shareTitle, shareText);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-xl p-4 md:p-6 shadow-2xl"
    >
      <div id="final-table-export" className="bg-slate-900/50 rounded-lg p-4">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 text-center">
          🏆 THE FINAL TABLE
        </h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th className="p-3 text-left">TEAM</th>
                <th className="p-3 text-center">P</th>
                <th className="p-3 text-center">W</th>
                <th className="p-3 text-center">D</th>
                <th className="p-3 text-center">L</th>
                <th className="p-3 text-center">GF</th>
                <th className="p-3 text-center">GA</th>
                <th className="p-3 text-center">GD</th>
                <th className="p-3 text-center">PTS</th>
              </tr>
            </thead>
            <tbody>
              {sortedTable.map(([teamName, stats]) => (
                <tr key={teamName} className={`${getTeamColor(teamName)} ${teamName === 'WHITE' ? 'text-black' : 'text-white'} font-medium`}>
                  <td className="p-3 font-bold">{teamName}</td>
                  <td className="p-3 text-center">{stats.P}</td>
                  <td className="p-3 text-center">{stats.W}</td>
                  <td className="p-3 text-center">{stats.D}</td>
                  <td className="p-3 text-center">{stats.L}</td>
                  <td className="p-3 text-center">{stats.GF}</td>
                  <td className="p-3 text-center">{stats.GA}</td>
                  <td className="p-3 text-center">{stats.GF - stats.GA}</td>
                  <td className="p-3 text-center font-bold">{stats.PTS}</td>
                </tr>
              ))}
               {sortedTable.length === 0 && (
                <tr>
                  <td colSpan="9" className="text-center p-4 text-white/70">No match data to display.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-6 flex flex-col sm:flex-row justify-center items-center gap-4">
        {isArchived ? (
          <div className="flex items-center gap-2 text-green-400 font-semibold bg-green-900/50 px-4 py-2 rounded-lg">
            <CheckCircle className="h-5 w-5" />
            <span>Scores Saved</span>
          </div>
        ) : (
          <Button onClick={onArchive} className="bg-green-600 hover:bg-green-700 text-white font-bold">
            <Save className="mr-2 h-4 w-4" />
            Save Final Scores
          </Button>
        )}
        <div className="flex gap-2">
          <Button onClick={handleExport} variant="outline" className="text-black font-bold border-white/50 bg-white/80 hover:bg-white">
            <Download className="mr-2 h-4 w-4" />
            PDF
          </Button>
          <Button onClick={handleShare} variant="outline" className="text-black font-bold border-white/50 bg-white/80 hover:bg-white">
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default FinalTable;
