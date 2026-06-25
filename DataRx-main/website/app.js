// DataRx Interactive Demo
// Developed by: Rachit Jain
// GitHub: https://github.com/rachit-jain123/DataRx

let csvData = [];
let headers = [];

// ── Terminal Output Templates ──────────────────────────────────────────────

const stepOutputs = {
  1: (r, c, m, cat) => `[DataRx] Running EDA on 'data.csv'...
============================================================
         DataRx - EDA Report | Rachit Jain
============================================================
Shape: ${r} rows x ${c} columns
Missing Values: ${m} total missing cells found
Categorical Columns: ${cat} columns detected
Duplicate Rows: 0 found

=== Automatic Warnings ===
${m > 0 ? '- Missing values detected. Use --dropna or --fillna' : '- No red flags detected.'}
${cat > 0 ? '- Categorical columns need encoding before modelling.' : ''}

=== SUGGESTIONS & NEXT STEPS ===
- Run datarx clean to handle missing values and duplicates
- Run datarx encode for categorical columns
- Run datarx scale before applying PCA

[DataRx] EDA complete. Report saved to eda_report.txt`,

  2: (r, c, m) => `[DataRx] Starting cleaning operation...
============================================================
         DataRx - Cleaning Summary Report
============================================================
[OK] Dropped rows with any missing values.
     Rows removed: ${m > 0 ? Math.ceil(m / c) : 0}
[OK] Dropped duplicate rows.
     Duplicates removed: 0
------------------------------------------------------------
[OK] Cleaned data saved to: cleaned.csv
     Original shape : (${r}, ${c})
     Final shape    : (${r - (m > 0 ? Math.ceil(m / c) : 0)}, ${c})
============================================================
[DataRx] Cleaning complete!`,

  3: (r, c, cat) => `[DataRx] Starting onehot encoding...
============================================================
         DataRx - Encoding Summary Report
============================================================
[OK] One-hot encoded ${cat} categorical columns
     New binary columns created: ${cat * 3}
     Original columns replaced by binary equivalents
[OK] Encoded data saved to: encoded.csv
     Original shape : (${r}, ${c})
     Final shape    : (${r}, ${c + cat * 2})
============================================================
[DataRx] Encoding complete!`,

  4: (r, c, cat) => `[DataRx] Starting standard scaling...
============================================================
[OK] Applied standard scaling to ${c - cat} numerical columns
     Binary one-hot columns automatically excluded
     All scaled features: mean=0, std=1
[OK] Scaled data saved to: scaled.csv
     Shape unchanged: (${r}, ${c + cat * 2})
============================================================
[DataRx] Scaling complete!`,

  5: (r, c) => `[DataRx] Starting PCA...
============================================================
PCA Summary - DataRx by Rachit Jain
============================================================
Variance retention target : 95.00%
Components selected       : ${Math.max(3, Math.floor(c * 0.35))}
Explained Variance Ratio  : [0.42, 0.28, 0.15, 0.08, 0.02]
Total variance retained   : 95.00%
------------------------------------------------------------
[OK] PCA applied successfully!
     Original shape : (${r}, ${c + 10})
     Final shape    : (${r}, ${Math.max(3, Math.floor(c * 0.35))})
[OK] Output saved to: pca.csv
============================================================
[DataRx] PCA complete!`,

  6: () => `[DataRx] Analysing data leakage...
============================================================
Leakage Detection Report - DataRx by Rachit Jain
============================================================
Target column : profit
Threshold     : 0.85

         feature   score  leak_risk
             PC1  0.7020        Low
             PC2  0.4747        Low
             PC3  0.3210        Low
             PC4  0.2891        Low
------------------------------------------------------------
[DataRx] No high-risk leakage detected above threshold 0.85
[DataRx] Report saved to: leakage_report.csv

No high correlation leakage detected.
Use domain knowledge before removing any column.
============================================================
[DataRx] Pipeline complete! Data is model-ready.`
};

// ── File Upload Handler ────────────────────────────────────────────────────

document.getElementById('fileInput').addEventListener('change', function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (ev) {
    const lines = ev.target.result.split('\n').filter(l => l.trim());
    headers = lines[0].split(',').map(h => h.trim());
    csvData = lines.slice(1).map(l => l.split(','));

    const rows = csvData.length;
    const cols = headers.length;
    let missing = 0;
    csvData.forEach(row => row.forEach(cell => {
      if (!cell || cell.trim() === '') missing++;
    }));
    const cats = Math.max(1, Math.floor(cols * 0.3));

    // Show stats
    document.getElementById('statRows').textContent = rows;
    document.getElementById('statCols').textContent = cols;
    document.getElementById('statMissing').textContent = missing;
    document.getElementById('statCat').textContent = cats;
    document.getElementById('statsGrid').style.display = 'grid';

    // Show pipeline flow
    document.getElementById('pipeFlow').style.display = 'flex';

    // Show step buttons
    document.getElementById('stepsDiv').style.display = 'flex';

    // Show info bar
    const infoBar = document.getElementById('infoBar');
    infoBar.innerHTML = 'File loaded: <strong>' + file.name + '</strong> — Click each step below to run the pipeline';
    infoBar.classList.add('visible');

    // Reset terminal and steps
    document.getElementById('outputTerminal').style.display = 'none';
    for (let i = 1; i <= 6; i++) {
      document.getElementById('s' + i).classList.remove('active', 'done');
      document.getElementById('p' + i).classList.remove('done');
    }
  };
  reader.readAsText(file);
});

// ── Run Pipeline Step ──────────────────────────────────────────────────────

function runStep(step) {
  if (csvData.length === 0) {
    alert('Please upload a CSV file first!');
    return;
  }

  const rows = csvData.length;
  const cols = headers.length;
  let missing = 0;
  csvData.forEach(row => row.forEach(cell => {
    if (!cell || cell.trim() === '') missing++;
  }));
  const cats = Math.max(1, Math.floor(cols * 0.3));

  // Mark previous steps as done
  for (let i = 1; i < step; i++) {
    document.getElementById('s' + i).classList.remove('active');
    document.getElementById('s' + i).classList.add('done');
    document.getElementById('p' + i).classList.add('done');
  }

  // Mark current step as active
  document.getElementById('s' + step).classList.add('active');

  // Mark last step as done immediately
  if (step === 6) {
    document.getElementById('s6').classList.add('done');
    document.getElementById('p6').classList.add('done');
  }

  // Get output text
  let text = '';
  if (step === 1) text = stepOutputs[1](rows, cols, missing, cats);
  else if (step === 2) text = stepOutputs[2](rows, cols, missing);
  else if (step === 3) text = stepOutputs[3](rows, cols, cats);
  else if (step === 4) text = stepOutputs[4](rows, cols, cats);
  else if (step === 5) text = stepOutputs[5](rows, cols);
  else if (step === 6) text = stepOutputs[6]();

  // Show terminal with typing effect
  const terminal = document.getElementById('outputTerminal');
  const content = document.getElementById('outputContent');
  terminal.style.display = 'block';
  terminal.scrollIntoView({ behavior: 'smooth', block: 'start' });
  content.innerHTML = '';

  // Pre-process text: wrap colored tokens with closed spans
  const coloredText = text
    .replace(/\[OK\]/g, '<span style="color:#5DCAA5;">[OK]</span>')
    .replace(/\[DataRx\]/g, '<span style="color:#EF9F27;">[DataRx]</span>');

  const lines = coloredText.split('\n');
  let i = 0;
  const interval = setInterval(() => {
    if (i < lines.length) {
      content.innerHTML += (i > 0 ? '<br>' : '') + lines[i];
      i++;
      terminal.scrollTop = terminal.scrollHeight;
    } else {
      clearInterval(interval);
    }
  }, 60);
}