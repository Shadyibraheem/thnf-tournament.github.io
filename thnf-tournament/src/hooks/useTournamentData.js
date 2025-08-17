
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { TEAMS, INITIAL_MATCHES_3_TEAMS, INITIAL_MATCHES_4_TEAMS } from '@/components/tournament/constants';
import { useToast } from '@/components/ui/use-toast';

const useTournamentData = (enabled = true) => {
  const { toast } = useToast();
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [teamRosters, setTeamRosters] = useState({});
  const [finalTable, setFinalTable] = useState({});
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const [currentTournament, setCurrentTournament] = useState(null);
  const [archivedTournaments, setArchivedTournaments] = useState([]);
  const [isArchived, setIsArchived] = useState(false);

  const calculateFinalTable = useCallback((matchesData, numTeams = 3) => {
    const newTable = {};
    TEAMS.slice(0, numTeams).forEach(team => {
      newTable[team.name] = { P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, PTS: 0 };
    });

    (matchesData || []).forEach(match => {
      if (match.scoreA !== null && match.scoreA !== '' && match.scoreB !== null && match.scoreB !== '' && match.teamA && match.teamB && newTable[match.teamA] && newTable[match.teamB]) {
        const scoreA = parseInt(match.scoreA, 10);
        const scoreB = parseInt(match.scoreB, 10);
        
        newTable[match.teamA].P++;
        newTable[match.teamB].P++;
        newTable[match.teamA].GF += scoreA;
        newTable[match.teamA].GA += scoreB;
        newTable[match.teamB].GF += scoreB;
        newTable[match.teamB].GA += scoreA;
        
        if (scoreA > scoreB) {
          newTable[match.teamA].W++;
          newTable[match.teamA].PTS += 3;
          newTable[match.teamB].L++;
        } else if (scoreA < scoreB) {
          newTable[match.teamB].W++;
          newTable[match.teamB].PTS += 3;
          newTable[match.teamA].L++;
        } else {
          newTable[match.teamA].D++;
          newTable[match.teamB].D++;
          newTable[match.teamA].PTS += 1;
          newTable[match.teamB].PTS += 1;
        }
      }
    });
    setFinalTable(newTable);
  }, []);

  const loadTournament = useCallback(async (tournamentId) => {
    setLoading(true);
    setError(null);
    try {
        const { data: tournamentData, error: tournamentError } = await supabase.from('tournaments').select('*').eq('id', tournamentId).single();
        if (tournamentError) throw tournamentError;
        setCurrentTournament(tournamentData);
        const numTeams = tournamentData.num_teams || 3;

        const { data: matchesData, error: matchesError } = await supabase.from('matches').select('*').eq('tournament_id', tournamentId).order('match_order');
        if (matchesError) throw matchesError;
        const formattedMatches = matchesData.map(m => ({ id: m.id, time: m.time, teamA: m.team_a, teamB: m.team_b, scoreA: m.score_a === null ? '' : m.score_a, scoreB: m.score_b === null ? '' : m.score_b, scorersA: m.scorers_a || [], scorersB: m.scorers_b || [] }));
        setMatches(formattedMatches);
        calculateFinalTable(formattedMatches, numTeams);
        
        const { data: rostersData, error: rostersError } = await supabase.from('team_rosters').select('*').eq('tournament_id', tournamentId);
        if (rostersError) throw rostersError;
        const newRosters = { RED: Array(6).fill(''), BLACK: Array(6).fill(''), WHITE: Array(6).fill(''), BLUE: Array(6).fill('') };
        rostersData.forEach(r => { if(newRosters[r.team_name]) newRosters[r.team_name][r.position] = r.player_name; });
        setTeamRosters(newRosters);

        const { data: archiveData, error: archiveError } = await supabase.from('tournament_archives').select('id').eq('tournament_id', tournamentId).maybeSingle();
        if (archiveError) throw archiveError;
        setIsArchived(!!archiveData);
    } catch (err) {
        console.error("Error loading tournament:", err);
        setError(err.message);
        toast({ variant: "destructive", title: "Error", description: "Could not load tournament data." });
    } finally {
        setLoading(false);
    }
  }, [calculateFinalTable, toast]);
  
  const createNewTournament = useCallback(async (numTeams = 3) => {
    setLoading(true);
    setError(null);
    const today = new Date().toISOString().split('T')[0];
    try {
      const { data: existingTournament, error: fetchError } = await supabase
        .from('tournaments')
        .select('*')
        .eq('tournament_date', today)
        .maybeSingle();

      if (fetchError) throw fetchError;
      
      if (existingTournament) {
        toast({ title: "Tournament Exists", description: "Loading today's existing tournament." });
        await loadTournament(existingTournament.id);
        return;
      }
      
      const { data: newTournament, error: insertError } = await supabase
        .from('tournaments')
        .insert({ tournament_date: today, num_teams: numTeams })
        .select()
        .single();
      if (insertError) throw insertError;

      const initialMatchesTemplate = numTeams === 4 ? INITIAL_MATCHES_4_TEAMS : INITIAL_MATCHES_3_TEAMS;
      const initialMatchesForDb = initialMatchesTemplate.map((m, i) => ({ tournament_id: newTournament.id, match_order: i, time: m.time, team_a: m.teamA, team_b: m.teamB, scorers_a: [], scorers_b: [] }));
      const { error: insertMatchesError } = await supabase.from('matches').insert(initialMatchesForDb);
      if (insertMatchesError) throw insertMatchesError;
      
      const { data: allTournaments, error: tournamentsError } = await supabase.from('tournaments').select('*').order('tournament_date', { ascending: false });
      if (tournamentsError) throw tournamentsError;
      setArchivedTournaments(allTournaments);

      await loadTournament(newTournament.id);
      toast({ title: "New Tournament Created!", description: `Ready for a ${numTeams}-team tournament on ${today}.` });
    } catch(err) {
        console.error("Error creating new tournament:", err);
        setError(err.message);
        toast({ variant: "destructive", title: "Error", description: "Could not create a new tournament." });
    } finally {
        setLoading(false);
    }
  }, [loadTournament, toast]);

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
        const { data: playersData, error: playersError } = await supabase.from('players').select('name');
        if (playersError) throw playersError;
        setPlayers(playersData.map(p => p.name).sort((a, b) => a.localeCompare(b)));

        const { data: allTournaments, error: tournamentsError } = await supabase.from('tournaments').select('*').order('tournament_date', { ascending: false });
        if (tournamentsError) throw tournamentsError;
        setArchivedTournaments(allTournaments);

        if (allTournaments.length > 0) {
            await loadTournament(allTournaments[0].id);
        } else {
            await createNewTournament(3);
        }
    } catch (err) {
        console.error("Error fetching initial data:", err);
        setError(err.message);
        toast({ variant: "destructive", title: "Error fetching initial data", description: err.message });
    } finally {
        setLoading(false);
    }
  }, [loadTournament, createNewTournament, toast]);

  useEffect(() => {
    if (enabled) {
      fetchInitialData();
    }
  }, [enabled, fetchInitialData]);

  const updateMatch = async (matchId, field, value) => {
    const updatedMatches = matches.map(m => (m.id === matchId ? { ...m, [field]: value } : m));
    setMatches(updatedMatches);
    calculateFinalTable(updatedMatches, currentTournament?.num_teams);
    const dbMatch = updatedMatches.find(m => m.id === matchId);
    const dbPayload = { team_a: dbMatch.teamA, team_b: dbMatch.teamB, score_a: dbMatch.scoreA === '' ? null : parseInt(dbMatch.scoreA, 10), score_b: dbMatch.scoreB === '' ? null : parseInt(dbMatch.scoreB, 10), };
    await supabase.from('matches').update(dbPayload).eq('id', matchId);
  };
  
  const updateScorersInDb = async (matchId, scorersA, scorersB) => {
    await supabase.from('matches').update({ scorers_a: scorersA, scorers_b: scorersB }).eq('id', matchId);
  };

  const addScorer = (matchId, team) => {
    const updatedMatches = matches.map(m => {
      if (m.id === matchId) {
        const scorersField = team === 'A' ? 'scorersA' : 'scorersB';
        const updatedScorers = [...(m[scorersField] || []), { player: '', goals: 1 }];
        const newMatch = { ...m, [scorersField]: updatedScorers };
        updateScorersInDb(matchId, newMatch.scorersA, newMatch.scorersB);
        return newMatch;
      }
      return m;
    });
    setMatches(updatedMatches);
  };

  const updateScorer = (matchId, team, scorerIndex, field, value) => {
    const updatedMatches = matches.map(m => {
      if (m.id === matchId) {
        const scorersField = team === 'A' ? 'scorersA' : 'scorersB';
        const updatedScorers = m[scorersField].map((s, i) => i === scorerIndex ? { ...s, [field]: value } : s);
        const newMatch = { ...m, [scorersField]: updatedScorers };
        updateScorersInDb(matchId, newMatch.scorersA, newMatch.scorersB);
        return newMatch;
      }
      return m;
    });
    setMatches(updatedMatches);
  };

  const removeScorer = (matchId, team, scorerIndex) => {
    const updatedMatches = matches.map(m => {
      if (m.id === matchId) {
        const scorersField = team === 'A' ? 'scorersA' : 'scorersB';
        const updatedScorers = m[scorersField].filter((_, i) => i !== scorerIndex);
        const newMatch = { ...m, [scorersField]: updatedScorers };
        updateScorersInDb(matchId, newMatch.scorersA, newMatch.scorersB);
        return newMatch;
      }
      return m;
    });
    setMatches(updatedMatches);
  };

  const updateTeamRoster = async (team, position, player) => {
    setTeamRosters(prev => ({ ...prev, [team]: prev[team].map((p, i) => i === position ? player : p) }));
    if (!currentTournament) return;
    await supabase.from('team_rosters').upsert({ tournament_id: currentTournament.id, team_name: team, position, player_name: player }, { onConflict: 'tournament_id, team_name, position' });
  };

  const addNewPlayer = async (newPlayerName) => {
    if (newPlayerName && !players.includes(newPlayerName)) {
      const { error } = await supabase.from('players').insert({ name: newPlayerName });
      if (error) { toast({ variant: "destructive", title: "Error", description: "Failed to add new player." }); return false; }
      setPlayers(prev => [...prev, newPlayerName].sort((a, b) => a.localeCompare(b)));
      return true;
    }
    return false;
  };
  
  const archiveCurrentTournament = async () => {
    if (!currentTournament || isArchived) {
      if(isArchived) toast({ title: "Already Saved", description: "This tournament's scores have already been saved." });
      return false;
    };
    calculateFinalTable(matches, currentTournament.num_teams);
    const { error } = await supabase.from('tournament_archives').insert({ tournament_id: currentTournament.id, tournament_date: currentTournament.tournament_date, final_table: finalTable });
    if (error) { console.error("Error archiving tournament:", error); return false; }
    setIsArchived(true);
    const { data: allTournaments, error: tournamentsError } = await supabase.from('tournaments').select('*').order('tournament_date', { ascending: false });
    if (!tournamentsError) setArchivedTournaments(allTournaments);
    return true;
  };

  const clearMatchSchedule = async () => {
    if (!currentTournament) return;
    const { error } = await supabase
      .from('matches')
      .update({ score_a: null, score_b: null, scorers_a: [], scorers_b: [] })
      .eq('tournament_id', currentTournament.id);
    if (error) {
      toast({ variant: "destructive", title: "Error", description: "Could not clear match schedule." });
    } else {
      await loadTournament(currentTournament.id);
    }
  };

  const clearTeamRosters = async () => {
    if (!currentTournament) return;
    const { error } = await supabase
      .from('team_rosters')
      .delete()
      .eq('tournament_id', currentTournament.id);
    if (error) {
      toast({ variant: "destructive", title: "Error", description: "Could not clear team rosters." });
    } else {
      await loadTournament(currentTournament.id);
    }
  };
  
  const clearAllData = async () => {
      await clearMatchSchedule();
      await clearTeamRosters();
  };

  return { players, matches, teamRosters, finalTable, loading, error, addNewPlayer, updateMatch, addScorer, updateScorer, removeScorer, updateTeamRoster, createNewTournament, archiveCurrentTournament, archivedTournaments, loadTournament, currentTournament, isArchived, clearMatchSchedule, clearTeamRosters, clearAllData };
};

export default useTournamentData;
