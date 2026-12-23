// Everything the site lists. To add a project, add a row: name, kinds, one line, tags, links. Then run `node prerender.mjs`.
/** Your Buy Me a Coffee address. While it is empty the site says “coming soon”. */
export const COFFEE = 'https://buymeacoffee.com/smallfreethings';
const GH = 'https://github.com/VividhDesign/';
export const KINDS = { all: 'All', ml: 'AI and ML', sys: 'Systems', web: 'Web apps', india: 'For India', lab: 'Experiments' };
export const PROJECTS = [
  { n: 'Strata', k: ['sys', 'ml'], d: 'Vector database from scratch: HNSW index, SIMD kernels, crash-safe storage, REST server and Python bindings.', t: 'C++17, Python', l: { Code: GH + 'strata', Playground: 'https://evident-rag.streamlit.app' }, demo: 'strata' },
  { n: 'Evident', k: ['ml'], d: 'Question answering over documents, with cited answers and a measured result for every part.', t: 'Python, PyTorch, RAG', l: { Live: 'https://evident-rag.streamlit.app', Code: GH + 'evident' }, demo: 'evident' },
  { n: 'Dhuaan', k: ['india', 'ml', 'web'], d: 'Forecasts when farm-fire smoke will reach your area and warns you in Hindi or English. Runner-up, WeMakeDevs × AWS.', t: 'Python, AWS Lambda, Step Functions', l: { Live: 'https://main.d300fn6sn0z3go.amplifyapp.com', Code: GH + 'dhuaan' }, demo: 'dhuaan' },
  { n: 'Pehle Poocho', k: ['india', 'web'], d: 'Checks a suspicious message for known Indian scams and shows the words that gave it away.', t: 'JavaScript, Hindi and Hinglish text', l: { Live: 'https://vividhdesign.github.io/pehle-poocho/', Code: GH + 'pehle-poocho' }, demo: 'pehle' },
  { n: 'Kavach', k: ['ml'], d: 'Worker-safety monitoring on CCTV: danger zones, man-down detection and tracking.', t: 'Python, OpenCV, YOLO11', l: { Code: GH + 'kavach' }, demo: 'kavach' },
  { n: 'Indus 1.1B GGUF', k: ['ml', 'india'], d: 'An unofficial conversion of Tech Mahindra Makers Lab’s Hindi model so it runs on a laptop. The smallest file is 0.76 GB.', t: 'llama.cpp, Python', l: { 'Hugging Face': 'https://huggingface.co/vividh111/Indus-1.1B-GGUF' } },
  { n: 'StayFund', k: ['ml', 'web'], d: 'Predicts how long a shelter pet will wait for a home and turns the wait into a funding goal donors can check.', t: 'Python, JavaScript', l: { Live: 'https://vividhdesign.github.io/stayfund/', Code: GH + 'stayfund' } },
  { n: 'Necromancer', k: ['web', 'sys'], d: 'Examines a dead JavaScript repo, writes its death certificate and a step-by-step plan to revive it.', t: 'TypeScript, AWS Lambda', l: { Live: 'https://6bg7wuhhwqhu5friajmvw7sapu0kdpze.lambda-url.us-east-1.on.aws', Video: 'https://youtu.be/sjpltVQNRT4', Code: GH + 'necromancer' } },
  { n: 'Handback', k: ['web', 'ml'], d: 'Return desk for rental shops: PayPal deposit holds, photo comparison, and a person approves every charge. Sandbox demo.', t: 'TypeScript, PayPal', l: { Live: 'https://handback-nvq9.onrender.com', Code: GH + 'handback' } },
  { n: 'FactFit', k: ['web', 'ml'], d: 'Tailors a job application and blocks any claim your verified facts don’t prove.', t: 'TypeScript, Next.js', l: { Live: 'https://factfit-eight.vercel.app', Code: GH + 'factfit' } },
  { n: 'Dhuaan for Alexa+', k: ['india', 'sys'], d: 'Ask a voice assistant whether smoke will reach home tonight. An MCP server with an Echo Show card.', t: 'TypeScript, MCP', l: { Code: GH + 'dhuaan-alexa' } },
  { n: 'OverlayAi', k: ['ml', 'web'], d: 'An always-on-top AI assistant for macOS that can read your screen. Works with local models.', t: 'Electron, Ollama', l: { Download: GH + 'OverlayAi/releases/latest', Code: GH + 'OverlayAi' } },
  { n: 'Udyam Digital', k: ['india', 'web'], d: 'Advisor, clear quote, KYC and order tracking for a small business buying internet. Team prototype for a made-up operator.', t: 'Python, AWS', l: { Live: 'https://wd6qzv3q63prybzrordu4awrwe0opurm.lambda-url.ap-south-1.on.aws/', Code: GH + 'udyam-digital' } },
  { n: 'SunoNotes', k: ['ml', 'india'], d: 'Turns a recorded lecture into captions and notes on your own PC, in English or Hindi. Working prototype.', t: 'Python, Whisper', l: { Code: GH + 'sunonotes' } },
  { n: 'ForecastIQ', k: ['ml', 'web'], d: 'Short-term forecasts with confidence ranges and what-if scenarios. Built for NatWest’s Code for Purpose.', t: 'React, Python', l: { Live: 'https://forecastiq-natwest.vercel.app', Code: GH + 'forecastiq-natwest' } },
  { n: 'CodeArena', k: ['web', 'sys'], d: 'An online judge that runs each submission in its own locked-down container.', t: 'Node.js, React, Docker', l: { Live: 'https://code-arena-alpha-two.vercel.app', Code: GH + 'CodeArena' } },
  { n: 'SnapLink', k: ['web', 'sys'], d: 'URL shortener with click analytics, expiring links and Redis caching.', t: 'Node.js, MongoDB, Redis', l: { Live: 'https://url-shortener-peach-five.vercel.app', Code: GH + 'URL-Shortener' } },
  { n: 'VCart', k: ['web'], d: 'A full online store, from product pages to checkout.', t: 'MongoDB, Express, React, Node.js', l: { Live: 'https://v-cart-rho.vercel.app', Code: GH + 'VCart' } },
  { n: 'Can’t Pass', k: ['web'], d: 'A school-themed platform game that cheats. Six lessons, and the menu trolls you too.', t: 'JavaScript, Canvas', l: { Play: 'https://vividhgames.itch.io/cant-pass' } },
  { n: 'ResearchIE', k: ['ml'], d: 'Several AI agents plan, research and critique a report together.', t: 'Python, LangGraph, FAISS', l: { Code: GH + 'ResearchIE' } },
  { n: 'Stress detection', k: ['ml', 'lab'], d: 'Compares 13 models at spotting stress in Reddit posts and explains their decisions.', t: 'Python, scikit-learn, SHAP', l: { Code: GH + 'StressSocialMedia' } },
  { n: 'Vesuvius flywheel', k: ['ml', 'lab'], d: 'Looking for ink inside burnt Roman scrolls from 3D scans. In progress, first model still training.', t: 'Python, PyTorch', l: { Code: GH + 'vesuvius-flywheel' } },
  { n: 'Erdős problem 708', k: ['lab'], d: 'A computer search on an open maths problem. Partial, done largely with AI, and not yet reviewed by anyone.', t: 'Python', l: { Code: GH + 'erdos-708-hall-search' } },
];
const pr = (r, n, d, s = 'merged') => ({ r, n, d, s, u: `https://github.com/${r}/pull/${n}` });
export const PRS = [
  pr('unum-cloud/USearch', 793, 'Rebuild the key lookup after compact() moves vectors'),
  pr('pandas-dev/pandas', 71327, 'Test that grouped rolling windows keep group order when sort=False'),
  pr('sktime/sktime', 11424, 'Forecast quantiles were filed under the wrong variables'),
  pr('sktime/sktime', 11370, 'Median error metrics crashed when weights came as a list'),
  pr('sktime/skpro', 1211, 'The same quantile mix-up in multi-output regression'),
  pr('sktime/skpro', 1193, 'Mixture distributions ignored their weights'),
  pr('sktime/skpro', 1188, 'MeanScale.mean ignored the scale parameter'),
  pr('sktime/skbase', 603, 'Tag filter crashed on values that can’t be hashed'),
  pr('pandas-dev/pandas', 72712, 'KeyError named the whole list instead of the missing label', 'open'),
  pr('facebookresearch/faiss', 5969, 'Keep exact-duplicate vectors reachable in HNSW', 'open'),
  pr('MariaDB/server', 5879, 'Crash while inserting into a vector index', 'open'),
  pr('django/django', 22175, 'Time zone offsets written without a colon', 'open'),
  pr('sktime/sktime', 11453, 'Differencer gave wrong forecasts after an update', 'open'),
  pr('sktime/sktime', 11452, 'Differencer failed on fewer time points than lags', 'open'),
  pr('sktime/pytorch-forecasting', 2461, 'Normal distribution losses failed on zero targets', 'open'),
  pr('sktime/pytorch-forecasting', 2460, 'Load GPU-trained models on a CPU', 'open'),
  pr('sktime/skpro', 1196, 'IID.energy averaged over columns instead of summing', 'open'),
  pr('sktime/skpro', 1194, 'Single-value lookup in two quantile distributions', 'open'),
  pr('sktime/skpro', 1190, 'Density scaling in QPD_U', 'open'),
  pr('sktime/skpro', 1189, 'Missing labels now raise a clear KeyError', 'open'),
];
export const SKILLS = {
  Languages: 'C++17, Python, JavaScript, TypeScript, SQL',
  'ML and retrieval': 'PyTorch, RAG, vector search, model evaluation, time series, OpenCV, llama.cpp',
  'Backend and cloud': 'Node.js, AWS Lambda, Step Functions, DynamoDB, MongoDB, Redis, Docker',
  'How I check my work': 'Benchmarks, regression tests, sanitizers, bootstrap confidence intervals',
};
// ef, then [recall, queries a second] for each library. From strata/bench/results/sift.json.
export const SIFT = [[10,.708,47147,.7157,46424,.7089,22654],[16,.8008,35160,.8076,34395,.8002,17248],[24,.8644,26361,.8736,25728,.8652,13190],[32,.9028,21265,.9108,20868,.9039,10770],[48,.9432,15609,.9486,14744,.9431,7851],[64,.963,12279,.9676,11238,.9636,6283],[96,.9813,8762,.9835,7691,.9814,4505],[128,.9892,6857,.9904,5836,.9894,3561],[192,.9952,4862,.9954,3974,.9952,2542],[256,.9973,3829,.9973,3001,.9973,1999],[384,.9987,2712,.9987,1999,.9986,1425],[512,.9991,2121,.999,1489,.999,1122]];
// System, nDCG@10 on SciFact, NFCorpus, FiQA, then median wait in ms (FiQA). From evident/README.md.
export const EVID = [['Keyword search (BM25)', .680, .321, .238, .4], ['Meaning search (dense)', .713, .345, .400, 5.9], ['Tuned hybrid, what I shipped', .733, .365, .415, 6.9], ['Hybrid + small re-ranker', .694, .357, .372, 204], ['Hybrid + large re-ranker', .718, .324, .347, 1160]];
export const SAMPLES = [
  ['Digital arrest', 'This is Inspector Sharma from CBI Mumbai. A parcel with drugs was booked on your Aadhaar and a case has been registered. You are under digital arrest. Stay on the video call and do not tell your family.'],
  ['बिजली कटेगी', 'प्रिय ग्राहक, पिछले महीने का बिल अपडेट न होने के कारण आज रात 9:30 बजे आपकी बिजली काट दी जाएगी। तुरंत बिजली अधिकारी को इस नंबर पर कॉल करें।'],
  ['Job on Telegram', 'Work from home job! Like YouTube videos and earn Rs 5000 daily. No experience needed. Join our Telegram group now, pay a small registration fee to start.'],
  ['A normal message', 'Hi, reaching by 7. Can you order dinner? I will pay when I get home.'],
];
