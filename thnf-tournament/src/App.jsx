
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useToast } from '@/components/ui/use-toast';
import useTournamentData from '@/hooks/useTournamentData';
import { useAuth } from '@/contexts/SupabaseAuthContext';

import Header from '@/components/tournament/Header';
import MatchSchedule from '@/components/tournament/MatchSchedule';
import TeamRosters from '@/components/tournament/TeamRosters';
import FinalTable from '@/components/tournament/FinalTable';
import PlayerManager from '@/components/tournament/PlayerManager';
import TournamentControls from '@/components/tournament/TournamentControls';
import { RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

function App() {
  const { toast } = useToast();
  const { isLoading: isAuthLoading } = useAuth();
  const [showNewTournamentDialog, setShowNewTournamentDialog] = useState(false);
  const [newTournamentTeamCount, setNewTournamentTeamCount] = useState(3);
  const [dialogConfig, setDialogConfig] = useState({
    isOpen: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

  const {
    players,
    matches,
    teamRosters,
    finalTable,
    loading: isDataLoading,
    error,
    addNewPlayer,
    updateMatch,
    addScorer,
    updateScorer,
    removeScorer,
    updateTeamRoster,
    createNewTournament,
    archiveCurrentTournament,
    archivedTournaments,
    loadTournament,
    currentTournament,
    isArchived,
    clearMatchSchedule,
    clearTeamRosters,
    clearAllData,
  } = useTournamentData(!isAuthLoading);

  const openConfirmationDialog = (title, description, onConfirm) => {
    setDialogConfig({ isOpen: true, title, description, onConfirm });
  };

  const handleClear = async (clearFn, successMsg) => {
    await clearFn();
    toast({ title: "Data Cleared", description: successMsg });
    setDialogConfig({ isOpen: false });
  };

  const handleSaveData = () => {
    toast({
      title: "Data Synced!",
      description: "Your changes have been saved to the database.",
    });
  };

  const handleAddPlayer = async (playerName) => {
    const success = await addNewPlayer(playerName);
    if (success) {
      toast({
        title: "Player Added!",
        description: `${playerName} has been added to the list.`,
      });
    } else {
      toast({
        title: "Player Exists",
        description: `${playerName} is already in the list.`,
        variant: "destructive",
      });
    }
  };
  
  const handleArchive = async () => {
    const success = await archiveCurrentTournament();
    if (success) {
      toast({ title: "Tournament Archived!", description: "The final scores have been saved." });
    } else {
      toast({ title: "Archive Failed", description: "Could not save the tournament scores.", variant: "destructive" });
    }
  };

  const handleCreateNewTournament = (numTeams) => {
    setNewTournamentTeamCount(numTeams);
    setShowNewTournamentDialog(true);
  };

  const confirmNewTournament = async () => {
    if(!isArchived) {
      await archiveCurrentTournament();
    }
    await createNewTournament(newTournamentTeamCount);
    setShowNewTournamentDialog(false);
  };

  if (isAuthLoading || isDataLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="text-white text-2xl flex items-center gap-4 text-center">
          <RefreshCw className="animate-spin h-8 w-8" />
          <span>Loading Tournament Data...</span>
        </div>
      </div>
    );
  }

  if (error) {
     return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-red-800 to-red-700 flex items-center justify-center p-4">
        <div className="text-white text-2xl text-center">
          <p>Error loading data:</p>
          <p className="text-lg mt-2 font-mono bg-red-900/50 p-4 rounded">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-blue-900 to-indigo-900 p-4 font-sans">
      <Helmet>
        <title>Tournament Management System</title>
        <meta name="description" content="Complete tournament management system with scoring, team rosters, and final standings" />
        <meta property="og:title" content="Tournament Management System" />
        <meta property="og:description" content="Complete tournament management system with scoring, team rosters, and final standings" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap" rel="stylesheet" />
      </Helmet>

      <div className="max-w-7xl mx-auto space-y-8">
        <Header />
        
        <TournamentControls 
          createNewTournament={handleCreateNewTournament}
          archivedTournaments={archivedTournaments}
          loadTournament={loadTournament}
          currentTournamentId={currentTournament?.id}
        />

        <div id="tournament-export-area" className="space-y-8">
          <MatchSchedule
            matches={matches}
            teamRosters={teamRosters}
            onUpdateMatch={updateMatch}
            onAddScorer={addScorer}
            onUpdateScorer={updateScorer}
            onRemoveScorer={removeScorer}
            onSave={handleSaveData}
            onClear={() => openConfirmationDialog('Clear Match Schedule?', 'All scores and scorers will be reset. This cannot be undone.', () => handleClear(clearMatchSchedule, 'Match schedule has been cleared.'))}
            tournamentDate={currentTournament?.tournament_date}
            numTeams={currentTournament?.num_teams || 3}
          />

          <TeamRosters
            teamRosters={teamRosters}
            players={players}
            onUpdateTeamRoster={updateTeamRoster}
            onClear={() => openConfirmationDialog('Clear Team Rosters?', 'All players will be removed from teams. This cannot be undone.', () => handleClear(clearTeamRosters, 'Team rosters have been cleared.'))}
            numTeams={currentTournament?.num_teams || 3}
          />

          <FinalTable 
              finalTable={finalTable}
              onArchive={handleArchive}
              isArchived={isArchived}
              tournamentDate={currentTournament?.tournament_date}
              teamRosters={teamRosters}
              matches={matches}
          />
        </div>

        <PlayerManager onAddPlayer={handleAddPlayer} />

        <div className="flex justify-center mt-8">
            <Button
                variant="destructive"
                onClick={() => openConfirmationDialog(
                    'Clear All Tournament Data?',
                    'This will permanently reset all match scores and team rosters for the current tournament. This action cannot be undone.',
                    () => handleClear(clearAllData, 'All tournament data has been cleared.')
                )}
            >
                <Trash2 className="mr-2 h-4 w-4" />
                Clear All Tournament Data
            </Button>
        </div>
      </div>
      
      <AlertDialog open={showNewTournamentDialog} onOpenChange={setShowNewTournamentDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Create New Tournament?</AlertDialogTitle>
            <AlertDialogDescription>
              This will save the current tournament's final scores and start a fresh one for today. Are you sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmNewTournament}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={dialogConfig.isOpen} onOpenChange={(isOpen) => setDialogConfig(prev => ({ ...prev, isOpen }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogConfig.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {dialogConfig.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={dialogConfig.onConfirm}>Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default App;
