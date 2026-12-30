/* Previous Year Questions — source catalog and query helpers.
   Uses the existing material posting format for optional live paper links.
   All returned strings are data; the app escapes them before rendering. */
window.makeLumeraPYQ = (chapters) => {
  const C = window.LumeraCatalog;
  const grades = ['9','10','11','12'];
  const yearMax = () => new Date().getFullYear();
  const goodYear = y => Number.isInteger(y) && y >= 1900 && y <= yearMax();
  const clean = (v, n) => typeof v === 'string' ? v.trim().slice(0,n) : '';
  function link(v) {
    if (typeof v !== 'string' || v.length > 2000) return '';
    const https = C.https(v);
    if (https) return https;
    // Only explicitly packaged, relative PDF files are permitted.
    if (/^pyq\/papers\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.pdf$/i.test(v) &&
         !v.split('/').some(p => p === '.' || p === '..')) return v;
    return '';
  }
  function chapterIndex(g, n) {
    if (n === undefined || n === null || n === 0) return -1;
    return Number.isInteger(n) && n >= 1 && n <= chapters[g].length ? n-1 : null;
  }
  // A local record may be a paper, an answer key, a practice set, or a combination.
  function localRecord(x) {
    if (!x || !grades.includes(x.grade) || !goodYear(x.year)) return null;
    const title = clean(x.title,150), chapter = chapterIndex(x.grade,x.chapter);
    if (!title || chapter === null) return null;
    const paper = link(x.paper), answerKey = link(x.answerKey);
    const questions = Array.isArray(x.questions) && x.questions.length > 0 && x.questions.length <= 100 &&
      x.questions.every(C.question) ? x.questions.map(q=>({q:q.q,opts:[...q.opts],correct:q.correct,why:q.why})) : [];
    if (!paper && !answerKey && !questions.length) return null;
    return { grade:x.grade, year:x.year, title, chapter, paper, answerKey, questions, source:clean(x.source,250), sourceUrl:link(x.sourceUrl), adapted:x.adapted===true, paperLabel:clean(x.paperLabel,80), keyLabel:clean(x.keyLabel,80) };
  }
  // Publish existing Firestore Material items using:
  // PYQ 2025 | March Exam       (paper)
  // PYQ 2025 KEY | March Exam   (answer key; same year, title, grade, chapter)
  function liveRecord(x) {
    if (!x || x.type !== 'material' || !grades.includes(x.grade) || typeof x.title !== 'string') return null;
    const match = x.title.trim().match(/^PYQ\s+(\d{4})(?:\s+(KEY|ANSWER\s+KEY))?\s*[|:]\s*(.+)$/i);
    if (!match) return null;
    const year = Number(match[1]), title = clean(match[3],150), url = C.https(x.url);
    const chapter = x.chapter === -1 ? -1 : Number.isInteger(x.chapter) && chapters[x.grade][x.chapter] ? x.chapter : null;
    if (!goodYear(year) || !title || !url || chapter === null) return null;
    return { grade:x.grade, year, title, chapter, paper:match[2]?'':url, answerKey:match[2]?url:'',questions:[],source:clean(x.body,250) };
  }
  const key = x => [x.grade,x.year,x.chapter,x.title.toLowerCase().replace(/\s+/g,' ')].join('|');
  function collect(local=[], live=[]) {
    const merged = new Map();
    function add(x,prefer=false) {
      if (!x) return;
      const id=key(x), p=merged.get(id);
      if (!p) return merged.set(id,{...x,id});
      // Live links are authoritative; local practice sets remain available.
      merged.set(id,{...p,paper:prefer?(x.paper||p.paper):(p.paper||x.paper),answerKey:prefer?(x.answerKey||p.answerKey):(p.answerKey||x.answerKey),questions:p.questions.length?p.questions:x.questions,source:p.source||x.source,sourceUrl:p.sourceUrl||x.sourceUrl,adapted:p.adapted||x.adapted,paperLabel:prefer&&x.paper?x.paperLabel:p.paperLabel||x.paperLabel,keyLabel:prefer&&x.answerKey?x.keyLabel:p.keyLabel||x.keyLabel});
    }
    for (const x of Array.isArray(local)?local:[]) add(localRecord(x));
    // The app sends newest posts first. Process oldest first so latest links win.
    for (const x of Array.isArray(live)?[...live].reverse():[]) add(liveRecord(x),true);
    return [...merged.values()].sort((a,b)=>b.year-a.year || Number(!!(b.paper||b.answerKey))-Number(!!(a.paper||a.answerKey)) || a.chapter-b.chapter || a.title.localeCompare(b.title));
  }
  function years(records, grade) {
    const recent = Array.from({length:7},(_,i)=>yearMax()-i);
    return [...new Set([...recent,...records.filter(x=>x.grade===grade).map(x=>x.year)])].sort((a,b)=>b-a);
  }
  function filter(records, grade, {year='',kind='',chapter='',query=''}={}) {
    const needle=String(query).trim().toLowerCase();
    return records.filter(x=>x.grade===grade &&
      (!year||x.year===Number(year)) && (chapter===''||x.chapter===Number(chapter)) &&
      (!kind||(kind==='paper'&&!!(x.paper||x.answerKey))||(kind==='practice'&&x.questions.length>0)) &&
      (!needle||[x.title,x.year,x.source,chapters[grade][x.chapter]?.title,'PYQ','Previous Year Questions'].join(' ').toLowerCase().includes(needle)));
  }
  return {link,localRecord,liveRecord,collect,years,filter};
};
window.LumeraPYQ = window.makeLumeraPYQ(window.CHAPTERS);
if(window.MATH_CHAPTERS)window.LumeraMathPYQ=window.makeLumeraPYQ(window.MATH_CHAPTERS);

if(window.PHYSICS_CHAPTERS)window.LumeraPhysicsPYQ=window.makeLumeraPYQ(window.PHYSICS_CHAPTERS);
