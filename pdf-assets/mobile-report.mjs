import './jspdf-4.2.0.min.js';
import font from './report-font.mjs';

export function createReport(report, seal) {
  const doc = new globalThis.jspdf.jsPDF({unit:'mm',format:'a4',compress:true,putOnlyUsedFonts:true});
  doc.addFileToVFS('Report.ttf',font);
  doc.addFont('Report.ttf','Report','normal');
  doc.setFont('Report','normal');
  doc.setProperties({title:report.title,author:'А. А. Красноглазов',creator:'Первый шаг'});
  const left=17, right=193, width=right-left, bottom=272;
  const ink='#193d30', muted='#455c4d';
  let y;

  function pageHeader() {
    doc.setFillColor('#315e48');
    doc.rect(0,0,210,3,'F');
    if(seal)doc.addImage(seal,'PNG',left,10,17,17,'seal');
    const brandX=seal?left+21:left;
    doc.setTextColor(ink);
    doc.setFontSize(19);
    doc.text('Первый шаг',brandX,18);
    doc.setFontSize(9);
    doc.text('Врач-психиатр, психотерапевт А. А. Красноглазов',brandX,24);
    doc.setTextColor(muted);
    doc.setFontSize(8);
    doc.text(report.date,right,33,{align:'right'});
    doc.setDrawColor('#aec2b1');
    doc.line(left,36,right,36);
    y=46;
  }
  function newPage() {
    doc.addPage();
    pageHeader();
  }
  function lines(text,size,available=width) {
    doc.setFontSize(size);
    return doc.splitTextToSize(text,available);
  }
  function paragraph(rows,size,leading,color=ink,x=left) {
    for (const row of rows) {
      if (y+leading>bottom) newPage();
      doc.setFontSize(size);
      doc.setTextColor(color);
      doc.text(row,x,y);
      y+=leading;
    }
  }
  pageHeader();
  paragraph(lines(report.title,19),19,9);
  y+=3;
  for (const score of report.scores) {
    const label=lines(score.label,10.5,width-54);
    const rowHeight=Math.max(12,label.length*5+6);
    doc.setFillColor('#edf3eb');
    doc.roundedRect(left,y-4,width,rowHeight,1.4,1.4,'F');
    const start=y+2;
    y=start;
    paragraph(label,10.5,5,ink,left+4);
    doc.setFontSize(10);
    doc.text(score.value,right-4,start,{align:'right'});
    y=start+rowHeight-4;
  }
  y+=6;
  paragraph(lines(report.note,10),10,5);
  y+=3;
  paragraph(lines(report.care,10),10,5,muted);
  y+=5;
  doc.setTextColor(ink);
  doc.setFontSize(10);
  doc.textWithLink('Канал врача в Telegram · '+report.channel,left,y,{url:report.channel});

  for (const form of report.forms) {
    newPage();
    paragraph(lines(form.name,16),16,8);
    y+=3;
    for (const [index,[question,answer]] of form.pairs.entries()) {
      const prompt=lines((index+1)+'. '+question,10.5);
      const reply=lines('Ответ: '+answer,10,width-4);
      const block=prompt.length*5+reply.length*5+7;
      if (y+block>bottom && block<bottom-46) newPage();
      paragraph(prompt,10.5,5);
      y+=1;
      paragraph(reply,10,5,muted,left+4);
      doc.setDrawColor('#d7e3d8');
      doc.line(left,y,right,y);
      y+=6;
    }
  }
  const count=doc.getNumberOfPages();
  for (let i=1;i<=count;i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(muted);
    doc.text('Первый шаг',left,286);
    doc.text(i+' / '+count,right,286,{align:'right'});
  }
  return doc.output('blob');
}
