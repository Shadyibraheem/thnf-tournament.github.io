
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';
import { TEAMS } from '@/components/tournament/constants';

const addHeader = (doc, tournamentDate) => {
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('Tournament Results', doc.internal.pageSize.getWidth() / 2, 20, { align: 'center' });
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  const formattedDate = tournamentDate ? new Date(tournamentDate + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Today';
  doc.text(`Date: ${formattedDate}`, doc.internal.pageSize.getWidth() / 2, 30, { align: 'center' });
  doc.setLineWidth(0.5);
  doc.line(14, 35, doc.internal.pageSize.getWidth() - 14, 35);
};

const getTeamColors = (teamName) => {
    const team = TEAMS.find(t => t.name === teamName);
    if (!team) return { fillColor: [200, 200, 200], textColor: [0, 0, 0] };
    switch (team.name) {
        case 'RED': return { fillColor: [239, 68, 68], textColor: [255, 255, 255] };
        case 'BLACK': return { fillColor: [0, 0, 0], textColor: [255, 255, 255] };
        case 'WHITE': return { fillColor: [255, 255, 255], textColor: [0, 0, 0] };
        case 'BLUE': return { fillColor: [59, 130, 246], textColor: [255, 255, 255] };
        default: return { fillColor: [200, 200, 200], textColor: [0, 0, 0] };
    }
};

export const exportToPdf = (fileName, tournamentDate, teamRosters, matches, finalTable) => {
  const doc = new jsPDF('p', 'pt', 'a4');
  addHeader(doc, tournamentDate);
  let startY = 50;
  
  const numTeams = Object.keys(teamRosters).filter(k => teamRosters[k].some(p => p)).length || TEAMS.length;
  const teamsToDisplay = TEAMS.slice(0, numTeams);
  
  // Team Rosters
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('👥 The Teams', 40, startY);
  startY += 20;

  const rosterBody = teamsToDisplay.map(team => {
    const players = teamRosters[team.name]?.filter(p => p).join(', ') || 'No players assigned';
    return [{ content: team.name, styles: { ...getTeamColors(team.name), fontStyle: 'bold' } }, players];
  });
  
  doc.autoTable({
    head: [['Team', 'Players']],
    body: rosterBody,
    startY: startY,
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74], textColor: 255, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 80 } },
  });
  startY = doc.autoTable.previous.finalY + 30;

  // Match Schedule
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('⚽ Match Schedule', 40, startY);
  startY += 20;

  const matchBody = matches.map(match => [
    match.time,
    { content: match.teamA, styles: { fontStyle: 'bold' } },
    `${match.scoreA} - ${match.scoreB}`,
    { content: match.teamB, styles: { fontStyle: 'bold' } },
    (match.scorersA || []).map(s => `${s.player} (${s.goals})`).join(', '),
    (match.scorersB || []).map(s => `${s.player} (${s.goals})`).join(', '),
  ]);

  doc.autoTable({
    head: [['Time', 'Team A', 'Result', 'Team B', 'Scorers (A)', 'Scorers (B)']],
    body: matchBody,
    startY: startY,
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74], textColor: 255, fontStyle: 'bold' },
    styles: { cellPadding: 5, fontSize: 8 },
    didParseCell: function (data) {
        if (data.section === 'body' && (data.column.index === 1 || data.column.index === 3)) {
            const teamName = data.cell.raw.content;
            const colors = getTeamColors(teamName);
            data.cell.styles.fillColor = colors.fillColor;
            data.cell.styles.textColor = colors.textColor;
        }
    }
  });
  
  startY = doc.autoTable.previous.finalY + 30;
  
  if (startY > doc.internal.pageSize.getHeight() - 150) {
      doc.addPage();
      startY = 50;
  }

  // Final Table
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('🏆 The Final Table', 40, startY);
  startY += 20;

  const sortedTable = Object.entries(finalTable)
    .sort(([,a], [,b]) => {
      if (b.PTS !== a.PTS) return b.PTS - a.PTS;
      const goalDiffA = a.GF - a.GA;
      const goalDiffB = b.GF - b.GA;
      if (goalDiffB !== goalDiffA) return goalDiffB - goalDiffA;
      return b.GF - a.GF;
    });

  const tableBody = sortedTable.map(([teamName, stats]) => [
    { content: teamName, styles: { fontStyle: 'bold' } },
    stats.P, stats.W, stats.D, stats.L, stats.GF, stats.GA, stats.GF - stats.GA, { content: stats.PTS, styles: { fontStyle: 'bold' } }
  ]);

  doc.autoTable({
    head: [['Team', 'P', 'W', 'D', 'L', 'GF', 'GA', 'GD', 'PTS']],
    body: tableBody,
    startY: startY,
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74], textColor: 255, fontStyle: 'bold' },
    didParseCell: function (data) {
        if (data.section === 'body' && data.column.index === 0) {
            const teamName = data.cell.raw.content;
            const colors = getTeamColors(teamName);
            data.cell.styles.fillColor = colors.fillColor;
            data.cell.styles.textColor = colors.textColor;
        }
    }
  });

  doc.save(fileName);
};


export const shareData = async (elementId, title, text) => {
    // We create a temporary, off-screen container for rendering to get a better image
    const exportContainer = document.createElement('div');
    exportContainer.id = 'pdf-export-container';
    document.body.appendChild(exportContainer);

    const matchScheduleEl = document.getElementById('match-schedule-export');
    const finalTableEl = document.getElementById('final-table-export');

    if (!matchScheduleEl || !finalTableEl) {
        console.error("Required elements for sharing not found.");
        document.body.removeChild(exportContainer);
        return;
    }
    
    exportContainer.innerHTML = `
        <div style="background-color: #0f172a; padding: 2rem; width: 800px;">
            ${matchScheduleEl.innerHTML}
            <div style="height: 2rem;"></div>
            ${finalTableEl.innerHTML}
        </div>
    `;

  try {
    const canvas = await html2canvas(exportContainer, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#0f172a',
    });
    canvas.toBlob(async (blob) => {
      if (navigator.share && blob) {
        const file = new File([blob], `${title.replace(/\s/g, '_')}.png`, { type: 'image/png' });
        try {
          await navigator.share({
            title: title,
            text: text,
            files: [file],
          });
        } catch (error) {
          console.error('Error sharing:', error);
        }
      } else {
        alert('Web Share API is not supported in your browser, or there was an error creating the image.');
      }
    }, 'image/png');
  } catch (error) {
    console.error('Error preparing share data:', error);
  } finally {
      document.body.removeChild(exportContainer);
  }
};
