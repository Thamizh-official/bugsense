// ==========================================
// BugSense - AI-Powered Coding Mentor Engine
// ==========================================

// Global state
let state = {
  activeTab: 'tutorials',
  currentLanguage: 'javascript',
  xp: 450,
  analyzedCount: 0,
  diagnosedCount: 0,
  successRatio: 0,
  unlockedHints: {}, // map of challengeId/temp -> Set of unlocked index
  activeChallenge: null,
  activePrep: null,
  activeTutorialChapter: 'html_intro',
  activeTutorialLang: 'html',
  mistakesLog: [],
  skills: {
    syntax: 60,
    logic: 45,
    complexity: 30,
    optimization: 35,
    speed: 50
  }
};

// Initial Language Templates
const CODE_TEMPLATES = {
  javascript: `// JavaScript Lab: Calculate average grade
function calculateAverage(nums) {
  let total = 0;
  for (let i = 0; i <= nums.length; i++) {
    total = total + nums[i];
  }
  return total / nums.length;
}`,
  python: `# Python Lab: Find duplicate elements
def has_duplicates(arr):
    for i in range(len(arr)):
        for j in range(i + 1, len(arr)):
            if arr[i] == arr[j] # Missing colon check
                return True
    return False`,
  java: `// Java Lab: Print array values
public class Main {
    public static void printArray(int[] arr) {
        // Bug: <= index bounds error
        for (int i = 0; i <= arr.length; i++) {
            System.out.println(arr[i]);
        }
    }
}`,
  cpp: `// C++ Lab: Countdown loop
#include <iostream>
using namespace std;

void countdown(int n) {
    while (n > 0) {
        cout << n << " ";
        // Missing decrement causes infinite loop
    }
}`,
  c: `// C Lab: Array length calculation bounds
#include <stdio.h>

void printArray(int arr[]) {
    // sizeof(arr) returns size of pointer (8 bytes), NOT array size!
    int len = sizeof(arr) / sizeof(arr[0]);
    for (int i = 0; i < len; i++) {
        printf("%d ", arr[i]);
    }
}`,
  csharp: `// C# Lab: Simple program console print
using System;
public class Program {
    public static void Main() {
        int[] nums = {1, 2, 3};
        // Bug: Missing semicolon on declaration line
        string msg = "Hello developer"
        Console.WriteLine(msg);
    }
}`,
  sql: `-- DBMS Lab: Query student records by GPA
SELECT student_name, gpa, major
WHERE gpa > 8.5;
-- Missing FROM students clause!`,
  html: `<!-- Web Tech Lab: Basic Card Markup -->
<div class="card">
  <h3>Student Profile</h3>
  <p>Grade Average: 9.2
  <!-- Missing closing tags -->`,
  css: `/* Web Tech Lab: Style custom card */
.card {
  background-color: #0d1124;
  color: #f8fafc;
  border: 1px solid #3b82f6;
  /* Missing ending curly brace */`,
  typescript: `// TypeScript Lab: Calculate area
function computeArea(width: number, height: number): number {
  return width * height;
}
// Bug: height is passed as a string type
let result = computeArea(10, "5");`,
  r: `# Statistics Lab: Sum vectors
vec1 <- c(1, 2, 3)
vec2 <- c(10, 20) # Length mismatch!
result <- vec1 + vec2`,
  matlab: `% MATLAB Lab: Access signal vector
signals = [0.15, 0.45, 0.90, 1.20];
% Bug: MATLAB is 1-indexed. Index 0 throws error!
first_sig = signals(0);`,
  kotlin: `// Mobile App Lab: Get username length
fun printNameLength(name: String?) {
    // Bug: name can be null, requires ?. safe call
    val length = name.length
    println(length)
}`,
  swift: `// iOS Lab: Optional unwrapping
var studentGrade: Int? = 85
// Bug: Optional Int must be unwrapped before adding
let finalGrade = studentGrade + 5`,
  php: `<?php
// PHP Web Lab: Print greeting
username = "tamil"; // Bug: Missing $ prefix
echo "Welcome, " . $username;
?>`
};

// Challenges Database
const CHALLENGES = [
  {
    id: 'ch1',
    title: 'Valid Parentheses Check',
    difficulty: 'easy',
    language: 'javascript',
    description: 'The function below is supposed to determine if the input string of parentheses is valid (all opened brackets are closed in the correct order). However, it is experiencing runtime issues or incorrect logical returns.',
    tags: ['Stacks', 'Strings'],
    xpReward: 100,
    buggyCode: `function isValidParentheses(str) {
  let stack = [];
  for (let i = 0; i < str.length; i++) {
    let char = str[i];
    if (char === '(' || char === '{' || char === '[') {
      stack.push(char);
    } else {
      // Logic error: pops element without checking if stack is empty
      // and mismatch brackets are ignored.
      let top = stack.pop();
      if (char === ')' && top !== '(') return false;
      if (char === '}' && top !== '{') return false;
      if (char === ']' && top !== '[') return false;
    }
  }
  // Missing check for unclosed brackets left in stack
  return true;
}`,
    solutionRegex: [
      /stack\.length\s*===\s*0/,
      /return\s+stack\.length\s*===\s*0/,
      /!stack\.length/,
      /if\s*\(\s*stack\.length\s*>\s*0\s*\)\s*return\s+false/
    ],
    hints: [
      "The function incorrectly returns <code>true</code> even when there are leftover open brackets that were never closed (e.g. inputting <code>'('</code>).",
      "A stack tracks open brackets. If we process the entire string and brackets remain inside the stack, it means some brackets were opened but never closed. The stack should be completely empty at the end!",
      "Look at the final return statement on line 13. Instead of returning <code>true</code> blindly, return whether the stack length is exactly 0: <code>return stack.length === 0;</code>."
    ],
    explanations: {
      1: "Initializes stack to keep track of opening brackets.",
      2: "Loops through each character in the input string.",
      4: "If it is an opening bracket, push it onto the stack.",
      8: "Pops the last opening bracket to match with the closing bracket.",
      9: "Validates matching pairs. If incorrect, fails early.",
      13: "Returns true directly without checking if the stack still has unclosed brackets."
    }
  },
  {
    id: 'ch2',
    title: 'Optimized Two Sum',
    difficulty: 'medium',
    language: 'python',
    description: 'This Python snippet finds two indices in an array that sum up to a target value. While correct, it is extremely slow for large inputs because of a nested loop bottleneck. Optimize it to O(N) complexity.',
    tags: ['Arrays', 'Hash Map'],
    xpReward: 150,
    buggyCode: `def two_sum(nums, target):
    # Performance bottleneck: nested loops O(N^2)
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`,
    solutionRegex: [
      /dict\(\)/,
      /\{\}/,
      /in\s+seen/,
      /seen\[/
    ],
    hints: [
      "The nested loops compare every single element with every other element, taking \(O(N^2)\) time. If your input lists contain thousands of elements, this will run extremely slowly.",
      "A hash map (dictionary in Python) can remember elements we have already scanned. We can search for the complement (<code>target - num</code>) in the dictionary instantly in \(O(1)\) constant time.",
      "Create a dictionary <code>seen = {}</code>. Loop once through <code>nums</code>. For each number, check if the required complement is already in <code>seen</code>. If so, return their indices. Otherwise, add the current number to <code>seen</code>."
    ],
    explanations: {
      1: "Defines the two_sum function accepting numbers and the target.",
      3: "Initiates outer loop scanning each element.",
      4: "Initiates nested inner loop, causing the quadratic O(N^2) complexity.",
      5: "Checks if elements at current indices sum to the target."
    }
  },
  {
    id: 'ch3',
    title: 'Array Index Printer',
    difficulty: 'easy',
    language: 'java',
    description: 'The following Java function iterates over an array of integers and prints each value. However, it throws an ArrayIndexOutOfBoundsException at runtime. Correct the boundary condition.',
    tags: ['Arrays', 'Loops'],
    xpReward: 80,
    buggyCode: `public class Main {
    public static void printArray(int[] arr) {
        // Syntax / Logic error in loop boundary check
        for (int i = 0; i <= arr.length; i++) {
            System.out.println(arr[i]);
        }
    }
}`,
    solutionRegex: [
      /i\s*<\s*arr\.length/
    ],
    hints: [
      "The loop goes past the end of the array, attempting to access an index equal to the array length, which triggers an <code>ArrayIndexOutOfBoundsException</code>.",
      "Java arrays start counting at 0. The last item is at index <code>arr.length - 1</code>. Accessing index <code>arr.length</code> is like looking for a sixth cupcake in a five-cupcake box!",
      "Go to the loop boundary condition on line 4. Change <code>i &lt;= arr.length</code> to <code>i &lt; arr.length</code> so the loop terminates safely before hitting the boundary."
    ],
    explanations: {
      3: "Initiates a loop that starts at index 0 and stops when index is equal to array length.",
      4: "Prints the item at index i. This will fail on the final iteration because index is out of bounds."
    }
  },
  {
    id: 'ch4',
    title: 'Infinite Counter Loop',
    difficulty: 'easy',
    language: 'cpp',
    description: 'This C++ function should count down from N to 1. But when run, it hangs and freezes the terminal. Find the missing control code.',
    tags: ['Control Flow', 'Loops'],
    xpReward: 90,
    buggyCode: `#include <iostream>
using namespace std;

void countdown(int n) {
    while (n > 0) {
        cout << n << " ";
        // Logic error: loop variable never changes
    }
}`,
    solutionRegex: [
      /n\-\-/,
      /n\s*\-=\s*1/,
      /n\s*=\s*n\s*\-\s*1/
    ],
    hints: [
      "The loop condition <code>n &gt; 0</code> stays true forever, causing the program to run in an infinite loop and freeze the execution console.",
      "A loop runs as long as its condition remains true. Since the loop variable <code>n</code> is never updated or decreased inside the loop body, it has no way to exit.",
      "Insert a decrement statement <code>n--;</code> or <code>n -= 1;</code> inside the curly braces of the <code>while</code> loop so that <code>n</code> eventually drops to 0."
    ],
    explanations: {
      5: "Starts a while loop that will run as long as n is greater than 0.",
      6: "Prints the value of n followed by a space.",
      7: "Loop block ends. Since n was never updated, the condition remains true forever."
    }
  },
  {
    id: 'ch5',
    title: 'Recursive Fibonacci Optimization',
    difficulty: 'medium',
    language: 'python',
    description: 'This standard recursive function computes Fibonacci numbers. However, computing fib(40) takes minutes! Optimize it using dynamic programming or memoization to prevent duplicate recursion calls.',
    tags: ['Recursion', 'Memoization'],
    xpReward: 200,
    buggyCode: `def fibonacci(n):
    if n <= 1:
        return n
    # Logic is correct, but recursion tree is O(2^N)
    return fibonacci(n - 1) + fibonacci(n - 2)`,
    solutionRegex: [
      /memo/,
      /cache/,
      /dp\s*=/,
      /lru_cache/
    ],
    hints: [
      "Every call to <code>fibonacci(n)</code> makes two recursive calls: to <code>n-1</code> and <code>n-2</code>. This results in an exponential growth of duplicate calls, \(O(2^N)\).",
      "Notice that the same values are computed repeatedly (e.g., <code>fibonacci(3)</code> is calculated multiple times). We can cache these values to avoid redundant work.",
      "Initialize a cache dictionary. For each call, check if the result is already in the cache. Alternatively, use Python's built-in <code>@lru_cache</code> from <code>functools</code>."
    ],
    explanations: {
      1: "Declares recursive fibonacci function.",
      2: "Base case: returns n if it is 0 or 1.",
      5: "Performs redundant recursive calls, calculating duplicate branches."
    }
  }
];

// Interview Prep Tracks Database
const PREP_TRACKS = [
  {
    id: 'prep1',
    title: 'Sliding Window Pattern',
    description: 'Learn to optimize nested subarray scans from O(N²) down to linear O(N) execution.',
    icon: '🪟',
    progress: 50,
    modulesCount: 4,
    skillsUpdated: ['optimization', 'complexity']
  },
  {
    id: 'prep2',
    title: 'Hash Map Lookup Optimizations',
    description: 'Replace search scans with constant O(1) time map dictionary queries.',
    icon: '🔑',
    progress: 25,
    modulesCount: 5,
    skillsUpdated: ['optimization', 'syntax']
  },
  {
    id: 'prep3',
    title: 'Two Pointers Iteration',
    description: 'Scan arrays from opposite ends to resolve challenges in single pass, saving space.',
    icon: '👈',
    progress: 0,
    modulesCount: 3,
    skillsUpdated: ['logic', 'complexity']
  },
  {
    id: 'prep4',
    title: 'Stack & Queue Structures',
    description: 'Recognize when stack depth tracks nested tags, parentheses or scheduling priority.',
    icon: '📚',
    progress: 80,
    modulesCount: 5,
    skillsUpdated: ['syntax', 'logic']
  }
];

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  initRouter();
  initEditor();
  renderChallenges();
  initTutorials();
  updateDashboardStats();
  updateAnalyticsView();
  syncLineNumbers();
});

// State Management
function saveState() {
  localStorage.setItem('bugsense_state', JSON.stringify({
    xp: state.xp,
    analyzedCount: state.analyzedCount,
    diagnosedCount: state.diagnosedCount,
    successRatio: state.successRatio,
    skills: state.skills,
    mistakesLog: state.mistakesLog
  }));
}

function loadState() {
  const saved = localStorage.getItem('bugsense_state');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      state.xp = parsed.xp ?? 450;
      state.analyzedCount = parsed.analyzedCount ?? 0;
      state.diagnosedCount = parsed.diagnosedCount ?? 0;
      state.successRatio = parsed.successRatio ?? 0;
      state.skills = parsed.skills ?? state.skills;
      state.mistakesLog = parsed.mistakesLog ?? [];
    } catch (e) {
      console.error('Failed to load storage state', e);
    }
  }
  updateXPBadge();
}

function updateXPBadge() {
  const levelEl = document.getElementById('user-level');
  const xpEl = document.querySelector('.user-xp');
  const level = Math.floor(state.xp / 200) + 1;
  if (levelEl) levelEl.textContent = `Level ${level}`;
  if (xpEl) xpEl.textContent = `${state.xp} XP`;
}

// Router & Tab switching
function initRouter() {
  const tabs = document.querySelectorAll('.nav-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      switchTab(target);
    });
  });
}

function switchTab(tabId) {
  state.activeTab = tabId;
  
  // Update header nav indicators
  document.querySelectorAll('.nav-tab').forEach(tab => {
    if (tab.getAttribute('data-tab') === tabId) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  // Toggle visible containers
  document.querySelectorAll('.tab-content').forEach(content => {
    if (content.getAttribute('id') === tabId) {
      content.classList.add('active');
    } else {
      content.classList.remove('active');
    }
  });

  // Additional triggers
  if (tabId === 'dashboard') {
    updateDashboardStats();
  } else if (tabId === 'analytics') {
    updateAnalyticsView();
  } else if (tabId === 'tutorials') {
    initTutorials();
  }
  
  // Adjust code editor layouts if workspace becomes visible
  if (tabId === 'workspace') {
    setTimeout(() => {
      syncLineNumbers();
    }, 50);
  }
}

// Editor Utilities
function initEditor() {
  const textarea = document.getElementById('code-textarea');
  textarea.value = CODE_TEMPLATES[state.currentLanguage];
  
  const modeLabel = document.getElementById('w3-mode-label');
  if (modeLabel) {
    modeLabel.textContent = `${state.currentLanguage.toUpperCase()} Workspace`;
  }
  
  // Tab key intercept
  textarea.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      textarea.value = textarea.value.substring(0, start) + "    " + textarea.value.substring(end);
      textarea.selectionStart = textarea.selectionEnd = start + 4;
      syncLineNumbers();
    }
  });

  // Sync scroll
  textarea.addEventListener('scroll', syncScroll);

  // Setup AI Diagnostics Tabs switching
  const aiTabs = document.querySelectorAll('.ai-tab-btn');
  aiTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      aiTabs.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const tabTarget = btn.getAttribute('data-ai-tab');
      document.querySelectorAll('.ai-pane').forEach(pane => {
        pane.classList.remove('active');
      });
      const targetPane = document.getElementById(`ai-pane-${tabTarget}`);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  // Setup Output View Tabs switching
  const outputTabs = document.querySelectorAll('.output-tab-btn');
  outputTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      outputTabs.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const tabTarget = btn.getAttribute('data-output-tab');
      document.querySelectorAll('.output-pane').forEach(pane => {
        pane.classList.remove('active');
      });
      const targetPane = document.getElementById(`output-pane-${tabTarget}`);
      if (targetPane) targetPane.classList.add('active');
    });
  });
  updatePreviewTabVisibility();
}

function handleLangChange() {
  const langSelect = document.getElementById('editor-lang-select');
  state.currentLanguage = langSelect.value;
  
  if (state.activeChallenge && state.activeChallenge.language !== state.currentLanguage) {
    // Left the challenge
    state.activeChallenge = null;
    showToast('Exited challenge mode', 'info');
  }

  textareaVal(CODE_TEMPLATES[state.currentLanguage]);
  clearAnalysisViews();
  updatePreviewTabVisibility();
  
  // Update ribbon label
  const modeLabel = document.getElementById('w3-mode-label');
  if (modeLabel) {
    modeLabel.textContent = `${state.currentLanguage.toUpperCase()} Workspace`;
  }
}

function textareaVal(val) {
  const textarea = document.getElementById('code-textarea');
  textarea.value = val;
  syncLineNumbers();
}

function syncLineNumbers() {
  const textarea = document.getElementById('code-textarea');
  const lineNumContainer = document.getElementById('editor-line-numbers');
  const lines = textarea.value.split('\n');
  const count = lines.length;
  
  let html = '';
  for (let i = 1; i <= count; i++) {
    html += `<div>${i}</div>`;
  }
  lineNumContainer.innerHTML = html;
  updateOverlayPosition();
}

function syncScroll() {
  const textarea = document.getElementById('code-textarea');
  const lineNumContainer = document.getElementById('editor-line-numbers');
  lineNumContainer.scrollTop = textarea.scrollTop;
  updateOverlayPosition();
}

function updateOverlayPosition() {
  const highlightOverlay = document.getElementById('error-highlight-overlay');
  const textarea = document.getElementById('code-textarea');
  const lineNum = highlightOverlay.dataset.lineNum;
  
  if (lineNum) {
    const lineIndex = parseInt(lineNum) - 1;
    // Calculation: font-size 0.9rem, line-height 1.6
    // 0.9 * 16px base * 1.6 = 23.04px per line.
    // Padding top: 1rem = 16px.
    const lineHeight = 0.9 * 16 * 1.6;
    const paddingTop = 16;
    const topOffset = paddingTop + lineIndex * lineHeight - textarea.scrollTop;
    
    highlightOverlay.style.height = `${lineHeight}px`;
    highlightOverlay.style.top = `${topOffset}px`;
    
    // Hide overlay if it scrolls outside the visible viewport
    if (topOffset < paddingTop || topOffset > textarea.clientHeight + paddingTop - lineHeight) {
      highlightOverlay.style.display = 'none';
    } else {
      highlightOverlay.style.display = 'block';
    }
  }
}


function resetEditor() {
  if (state.activeChallenge) {
    textareaVal(state.activeChallenge.buggyCode);
  } else {
    textareaVal(CODE_TEMPLATES[state.currentLanguage]);
  }
  clearAnalysisViews();
  showToast('Editor reset', 'info');
}

function clearAnalysisViews() {
  document.getElementById('error-highlight-overlay').style.display = 'none';
  document.getElementById('error-highlight-overlay').dataset.lineNum = '';
  const existingWarning = document.querySelector('.editor-inline-warning');
  if (existingWarning) {
    existingWarning.remove();
  }

  const studentContainer = document.getElementById('student-alert-container');
  if (studentContainer) {
    studentContainer.style.display = 'none';
    studentContainer.innerHTML = '';
  }

  const pulseEl = document.getElementById('mentor-pulse');
  if (pulseEl) pulseEl.className = 'mentor-pulse';
  
  const statusEl = document.getElementById('mentor-status');
  if (statusEl) statusEl.textContent = 'Ready to analyze code';
  
  // Reset gauges
  const syntaxGauge = document.getElementById('gauge-syntax');
  if (syntaxGauge) {
    syntaxGauge.className = 'healthy';
    syntaxGauge.textContent = '100%';
  }
  const logicGauge = document.getElementById('gauge-logic');
  if (logicGauge) {
    logicGauge.className = 'healthy';
    logicGauge.textContent = '100%';
  }
  const perfGauge = document.getElementById('gauge-performance');
  if (perfGauge) {
    perfGauge.className = 'healthy';
    perfGauge.textContent = '100%';
  }

  // Reset panes
  document.getElementById('hint-list-container').innerHTML = `
    <div class="info-placeholder-w3">
      <p>No errors found in editor. AI Advisor is ready to scan for bugs.</p>
    </div>`;

  document.getElementById('line-explainer-container').innerHTML = `
    <div class="info-placeholder-w3">
      <p>Select or hover lines in editor to check code line mechanics.</p>
    </div>`;

  document.getElementById('complexity-bench-container').innerHTML = `
    <div class="info-placeholder-w3">
      <p>Analyze clean code blocks to run complexity analysis.</p>
    </div>`;
    
  updateAIDrawerStatus(false);

  // Clear output terminal console lines
  const terminalBody = document.getElementById('terminal-stdout');
  if (terminalBody) {
    terminalBody.innerHTML = `
      <div class="terminal-line system">[SYSTEM] Workspace cleared. Ready for ${state.currentLanguage.toUpperCase()} execution.</div>
      <div class="terminal-line prompt"><span class="cursor">_</span></div>
    `;
  }

  // Clear live web preview iframe contents
  const iframe = document.getElementById('live-preview-iframe');
  if (iframe) {
    iframe.srcdoc = '';
  }
}

// Code Analysis Engine (Core Diagnostics)
function analyzeCode() {
  const code = document.getElementById('code-textarea').value;
  const lang = state.currentLanguage;
  
  if (!code.trim()) {
    showToast('Code is empty!', 'warning');
    return;
  }

  showToast('Analyzing code structure...', 'info');
  document.getElementById('mentor-status').textContent = 'Analyzing...';
  document.getElementById('mentor-pulse').className = 'mentor-pulse';

  setTimeout(() => {
    const diagnostic = runDiagnostics(code, lang);
    applyDiagnosticToUI(diagnostic);
    
    // Increment global counters
    state.analyzedCount++;
    if (diagnostic.hasError) {
      state.diagnosedCount++;
      // Update skills slightly on finding bugs (diagnostics skill)
      state.skills.logic = Math.min(100, state.skills.logic + 2);
      state.skills.syntax = Math.min(100, state.skills.syntax + 1);
      
      // Log this mistake
      logMistake(diagnostic.category, diagnostic.message, lang);
    } else {
      // Correct!
      state.skills.speed = Math.min(100, state.skills.speed + 3);
      if (state.activeChallenge) {
        // Complete challenge
        handleChallengeSuccess();
      }
    }
    
    state.successRatio = Math.round(((state.analyzedCount - state.diagnosedCount) / state.analyzedCount) * 100);
    saveState();
    updateDashboardStats();
    updateAnalyticsView();
  }, 750);
}

function runDiagnostics(code, lang) {
  const lines = code.split('\n');
  const response = {
    hasError: false,
    category: 'healthy', // 'syntax', 'logic', 'performance'
    message: 'Code is clean and free of obvious bugs!',
    lineNum: null,
    gaugeSyntax: 100,
    gaugeLogic: 100,
    gaugePerformance: 100,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
    complexityExplanation: 'Calculated basic linear blocks without loops or recursion.',
    optimizationTip: 'No nested iteration observed. Well structured!',
    studentTitle: 'Code Clear & Healthy!',
    studentBadge: 'Optimized ✅',
    studentWhyItMatters: 'No bugs or performance warnings were flagged in this scope. Your structural complexity is safe.',
    studentAnalogy: 'Your code is running like a perfectly calibrated train system. No delays, no collisions!',
    hints: [
      "Your code doesn't match any known bug profiles in our database.",
      "Check syntax logic and constraints manually. Looks good to go!",
      "If you're solving a challenge, click 'Submit' or verify if it returns the expected outputs."
    ],
    lineExplains: {}
  };

  // Generate generic line explanations first
  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('#')) {
      response.lineExplains[lineNum] = "Comment line describing code intent.";
    } else if (trimmed.includes('function') || trimmed.startsWith('def ') || trimmed.includes('class ')) {
      response.lineExplains[lineNum] = "Defines structural scope block.";
    } else if (trimmed.startsWith('for') || trimmed.startsWith('while')) {
      response.lineExplains[lineNum] = "Initializes execution loop control flow.";
    } else if (trimmed.startsWith('if') || trimmed.startsWith('elif') || trimmed.startsWith('else')) {
      response.lineExplains[lineNum] = "Conditional guard checking criteria.";
    } else if (trimmed.includes('return')) {
      response.lineExplains[lineNum] = "Exits method context returning calculated result.";
    } else if (trimmed.length > 0) {
      response.lineExplains[lineNum] = "Executes command instruction block.";
    } else {
      response.lineExplains[lineNum] = "Empty structural formatting line.";
    }
  });

  // Calculate Complexity
  let loopNesting = 0;
  let hasRecursion = false;
  let fnName = '';

  lines.forEach((line) => {
    // Check loop nests
    if (line.includes('for ') || line.includes('for(') || line.includes('while ') || line.includes('while(')) {
      loopNesting++;
    }
    // Check function recursion
    if (line.includes('def ')) {
      const match = line.match(/def\s+(\w+)/);
      if (match) fnName = match[1];
    } else if (line.includes('function ')) {
      const match = line.match(/function\s+(\w+)/);
      if (match) fnName = match[1];
    }
  });

  if (fnName && code.indexOf(fnName) !== code.lastIndexOf(fnName)) {
    hasRecursion = true;
  }

  if (loopNesting === 1) {
    response.timeComplexity = 'O(N)';
    response.complexityExplanation = 'A single loop scans input elements linearly.';
    response.optimizationTip = 'O(N) is standard for array checks. Look for early termination to save constants.';
  } else if (loopNesting >= 2) {
    response.timeComplexity = 'O(N²)';
    response.complexityExplanation = `Nested loops detected (${loopNesting} levels), processing pairs of inputs.`;
    response.optimizationTip = 'Nested loops lead to quadratic slowdowns. Use hash lookup dictionaries or sorting structures to optimize to O(N log N) or O(N).';
    response.gaugePerformance = 45;
  }

  if (hasRecursion) {
    response.timeComplexity = 'O(2^N)';
    response.spaceComplexity = 'O(N)';
    response.complexityExplanation = 'Branching recursive calls spawn an exponential execution tree. Stack depth requires linear auxiliary space.';
    response.optimizationTip = 'Exponential execution is highly bottlenecked. Implement memoization caching patterns or dynamic programming tables.';
    response.gaugePerformance = 30;
  }

  // 1. Language specific diagnostics (Simulated AST parser checks)
  
  // JavaScript Checks
  if (lang === 'javascript') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      
      // Index out of bounds (<= length)
      if (line.includes('<=') && (line.includes('.length'))) {
        response.hasError = true;
        response.category = 'logic';
        response.lineNum = lineNum;
        response.message = 'Off-by-one array index boundary condition. Accessing index length is out-of-bounds.';
        response.gaugeLogic = 30;
        response.studentTitle = 'Array Box Overflow (Off-by-One)';
        response.studentBadge = 'Crash Hazard 🛑';
        response.studentWhyItMatters = 'Your program is trying to access an index that is outside the array\'s boundaries. In programming, array counting starts at 0, so the last item is at index <strong>length - 1</strong>. Accessing index <strong>length</strong> results in an out-of-bounds error and crashes!';
        response.studentAnalogy = 'Imagine you have a box containing 5 cupcakes labeled 0, 1, 2, 3, and 4. If you reach in and ask for cupcake #5, you\'ll grab empty air and fall over! Change your loop guard to stop before the length of the array.';
        response.hints = [
          "Your code is crashing because it is reaching outside the boundaries of the array. The loop is trying to read an item that doesn't exist!",
          "Remember, array indexing in JavaScript starts at 0. So if a list has 5 elements, their positions are 0, 1, 2, 3, and 4. Position 5 is empty space!",
          "Look at line 4 (the <code>for</code> loop). Change the <code>&lt;=</code> comparison to a simple <code>&lt;</code>. This makes sure the loop stops exactly before reaching the invalid index."
        ];
        response.lineExplains[lineNum] = "WARNING: Off-by-one boundary check. This targets index length, causing an out-of-bounds error.";
        break;
      }

      // Comparison assignment error
      if (line.includes('if') && line.includes('=') && !line.includes('==') && !line.includes('===') && !line.includes('!=') && !line.includes('<=') && !line.includes('>=') && !line.includes('=>')) {
        response.hasError = true;
        response.category = 'logic';
        response.lineNum = lineNum;
        response.message = 'Assignment operator (=) used inside conditional statement. Expected evaluation comparison.';
        response.gaugeLogic = 40;
        response.studentTitle = 'Condition Assignment Trap';
        response.studentBadge = 'Logic Defect ⚠️';
        response.studentWhyItMatters = 'You used a single equals sign (<code>=</code>) inside an <code>if</code> check. A single equals sign assigns a value, which will always be true or overwrite your variables! To compare values, you must use comparison operators (<code>==</code> or <code>===</code>).';
        response.studentAnalogy = 'It\'s like asking: "Is this door open?" but instead of checking, you kick the door open yourself. You forced the door to open instead of checking its state!';
        response.hints = [
          "The program is overwriting the value of your check condition instead of checking if it is true. The condition is always evaluating to the assigned number.",
          "A single equals sign (<code>=</code>) is for saving values. To check if two things are identical, JavaScript requires comparison operators like strict <code>===</code>.",
          "Look at the conditional statement on line 3. Replace the single equals <code>x = 5</code> with a comparison operator like <code>x === 5</code>."
        ];
        response.lineExplains[lineNum] = "CRITICAL: Comparison error. Single '=' assigns value instead of evaluating truthiness.";
        break;
      }
    }
  }

  // Python Checks
  if (lang === 'python') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;

      // Check missing colon on scope headers
      if ((line.includes('def ') || line.includes('if ') || line.includes('for ') || line.includes('while ')) && !line.endsWith(':') && !line.includes('#')) {
        response.hasError = true;
        response.category = 'syntax';
        response.lineNum = lineNum;
        response.message = 'SyntaxError: missing expected colon (:) at end of scope block definition.';
        response.gaugeSyntax = 20;
        response.studentTitle = 'Missing Python Colon Gateway';
        response.studentBadge = 'Compiler Obstacle 🧱';
        response.studentWhyItMatters = 'Python expects a colon (<code>:</code>) at the end of block definition lines like <code>def</code>, <code>if</code>, <code>for</code>, or <code>while</code> to know that a new indented block of instructions is starting.';
        response.studentAnalogy = 'It\'s like a signpost that says "Indented Block Ahead" but you forgot to draw the arrow. Python gets lost and doesn\'t know where to look next!';
        response.hints = [
          "The Python interpreter is confused because it reached the end of a block header but didn't find the required colon character.",
          "In Python, keywords like <code>def</code>, <code>if</code>, <code>for</code>, and <code>while</code> are like gates to new code blocks. The colon <code>:</code> is the key that opens the door to the indented block of code inside.",
          "Go to line 5. Add a colon <code>:</code> directly after the condition so it looks like <code>if arr[i] == arr[j]:</code>."
        ];
        response.lineExplains[lineNum] = "SYNTAX ERROR: Missing trailing colon structure.";
        break;
      }
    }

    // Performance check for nested loops in Two Sum (if active challenge)
    if (state.activeChallenge && state.activeChallenge.id === 'ch2' && loopNesting >= 2) {
      response.hasError = true;
      response.category = 'performance';
      response.message = 'Inefficient nested loop O(N^2) complexity. Optimize to O(N) using a dictionary.';
      response.gaugePerformance = 40;
      response.studentTitle = 'Nested Loops Redundancy';
      response.studentBadge = 'Performance Lag ⚡';
      response.studentWhyItMatters = 'You are using nested loops, which checks every pair of numbers. For 1000 items, this does 1,000,000 checks. We can search in constant O(1) time using a dictionary hash map.';
      response.studentAnalogy = 'Imagine searching for a student in a school by checking every single student one by one. Instead, you could look up their classroom in a central directory office (our dictionary!) instantly.';
      response.hints = [
        "The nested loops compare every single element with every other element, taking \(O(N^2)\) time. If your input lists contain thousands of elements, this will run extremely slowly.",
        "A hash map (dictionary in Python) can remember elements we have already scanned. We can search for the complement (<code>target - num</code>) in the dictionary instantly in \(O(1)\) constant time.",
        "Create a dictionary <code>seen = {}</code>. Loop once through <code>nums</code>. For each number, check if the required complement is already in <code>seen</code>. If so, return their indices. Otherwise, add the current number to <code>seen</code>."
      ];
    }
  }

  // Java Checks
  if (lang === 'java') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;

      // Array boundary check
      if (line.includes('<=') && line.includes('.length')) {
        response.hasError = true;
        response.category = 'logic';
        response.lineNum = lineNum;
        response.message = 'ArrayIndexOutOfBoundsException boundary check error. Index matches array length.';
        response.gaugeLogic = 30;
        response.studentTitle = 'Array Box Overflow (Off-by-One)';
        response.studentBadge = 'Crash Hazard 🛑';
        response.studentWhyItMatters = 'Your program is trying to access an index that is outside the array\'s boundaries. In Java, array references run from index 0 to length - 1. Accessing index <strong>length</strong> results in a crash!';
        response.studentAnalogy = 'Imagine you have a box containing 5 cupcakes labeled 0, 1, 2, 3, and 4. If you reach in and ask for cupcake #5, you\'ll grab empty air and fall over! Change your loop guard to stop before the length of the array.';
        response.hints = [
          "Your program is throwing an <code>ArrayIndexOutOfBoundsException</code> at runtime. It's trying to access a slot that does not exist.",
          "Like JavaScript, Java arrays start at index 0. The last item is always at <code>length - 1</code>. If your loop counts all the way to <code>length</code>, it falls off the edge!",
          "Look at your loop guard on line 4. Replace the <code>&lt;=</code> comparison with a simple <code>&lt;</code> sign so it stops at the last valid index."
        ];
        response.lineExplains[lineNum] = "CRITICAL: Will throw ArrayIndexOutOfBoundsException on last iteration.";
        break;
      }
    }
  }

  // C++ Checks
  if (lang === 'cpp') {
    // Check for infinite loop countdown or prints
    let hasIncrement = false;
    let inWhile = false;
    let whileLine = 0;

    lines.forEach((line, idx) => {
      const lineNum = idx + 1;
      if (line.includes('while')) {
        inWhile = true;
        whileLine = lineNum;
      }
      if (inWhile && (line.includes('i++') || line.includes('++i') || line.includes('i +=') || line.includes('i =') || line.includes('n--') || line.includes('--n') || line.includes('n -=') || line.includes('n ='))) {
        hasIncrement = true;
      }
    });

    if (inWhile && !hasIncrement) {
      response.hasError = true;
      response.category = 'logic';
      response.lineNum = whileLine;
      response.message = 'Infinite Loop detected. Loop variables are not updated, locking runtime controls.';
      response.gaugeLogic = 20;
      response.studentTitle = 'Infinite Loop Trap (Forever running)';
      response.studentBadge = 'Logic Defect ⚠️';
      response.studentWhyItMatters = 'Your loop condition relies on variables that never change inside the loop body. Because the check stays true forever, the loop repeats indefinitely and locks up your computer.';
      response.studentAnalogy = 'It\'s like a hamster running on a wheel, but the exit door is locked. The hamster will keep running until it collapses because there\'s no way to step off!';
      response.hints = [
        "The program gets stuck in a loop forever, freezing the terminal or execution container.",
        "A <code>while</code> loop runs as long as its condition is true. If the variable in the condition never changes, the loop runs forever, like a record player stuck on a loop!",
        "Look inside the <code>while</code> loop starting on line 5. We need to decrease <code>n</code> so it eventually hits 0. Add <code>n--;</code> on a new line inside the loop."
      ];
      response.lineExplains[whileLine] = "WARNING: Infinite loop boundary. Variables inside are never modified.";
    }
  }

  // C Checks
  if (lang === 'c') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      if (line.includes('sizeof(arr)')) {
        response.hasError = true;
        response.category = 'logic';
        response.lineNum = lineNum;
        response.message = 'sizeof(arr) returns size of pointer, not array inside function.';
        response.gaugeLogic = 30;
        response.studentTitle = 'C Sizeof Pointer Trap';
        response.studentBadge = 'Logic Defect ⚠️';
        response.studentWhyItMatters = 'In C, passing an array to a function causes it to decay to a pointer. Calling <code>sizeof(arr)</code> inside a function returns pointer size (8 bytes on 64-bit systems), NOT array size. This leads to early loop termination or segment faults!';
        response.studentAnalogy = 'It\'s like trying to find out how many cards are in a deck by weighing only the cardboard packaging box. You get the size of the box (the pointer), not the cards!';
        response.hints = [
          "Your program is calculating the wrong array size, which makes your loop stop too early or read junk memory.",
          "In C, when you pass an array to a function, it shrinks to a simple pointer (address). Using <code>sizeof</code> on it inside the function only gives the size of the address (usually 8 bytes), not the size of the whole array!",
          "You cannot calculate the array size inside the function. Go to where you call the function, calculate the size there using <code>sizeof</code>, and pass it as a new argument <code>len</code>."
        ];
        break;
      }
    }
  }

  // C# Checks
  if (lang === 'csharp') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      if (line.includes('string msg =') && !line.includes(';')) {
        response.hasError = true;
        response.category = 'syntax';
        response.lineNum = lineNum;
        response.message = 'Missing ending semicolon in C# statement.';
        response.gaugeSyntax = 20;
        response.studentTitle = 'Missing C# Semicolon';
        response.studentBadge = 'Compiler Obstacle 🧱';
        response.studentWhyItMatters = 'C# is a strictly typed language requiring a semicolon (<code>;</code>) to terminate statements. Failing to add it blocks parsing and prevents compilation.';
        response.studentAnalogy = 'It\'s like writing a paragraph and completely forgetting to put a period at the end of your sentences. The computer runs everything together and fails to read!';
        response.hints = [
          "The compiler is reporting a syntax error because it can't figure out where your variable declaration ends.",
          "In C#, every individual instruction statement must end with a semicolon <code>;</code>. Think of it like a period at the end of a sentence so the computer doesn't read two lines as one!",
          "Go to line 6. Add a semicolon <code>;</code> to the end of the line: <code>string msg = \"Hello developer\";</code>"
        ];
        break;
      }
    }
  }

  // SQL Checks
  if (lang === 'sql') {
    if (code.includes('SELECT') && !code.includes('FROM')) {
      response.hasError = true;
      response.category = 'syntax';
      response.lineNum = 3;
      response.message = 'Missing database table source (FROM clause) in SQL query.';
      response.gaugeSyntax = 30;
      response.studentTitle = 'Missing Database Source (FROM)';
      response.studentBadge = 'Compiler Obstacle 🧱';
      response.studentWhyItMatters = 'An SQL query requires a target data source. You told the database WHAT fields to retrieve (SELECT) but did not specify WHICH table (FROM) contains this data!';
      response.studentAnalogy = 'It\'s like asking a librarian to fetch books written by Shakespeare, but not specifying which library floor or directory database to query. They don\'t know where to look!';
      response.hints = [
        "The database query is complaining because it doesn't know where to search for the data columns.",
        "An SQL query is like asking a librarian: 'Get me the title and author (SELECT), from the fiction cabinet (FROM), where the author is Shakespeare (WHERE)'. You forgot to say from which database table to get it!",
        "Insert a new line with <code>FROM students</code> between the <code>SELECT</code> line and the <code>WHERE</code> line."
      ];
    }
  }

  // HTML Checks
  if (lang === 'html') {
    if (code.includes('<p>') && !code.includes('</p>')) {
      response.hasError = true;
      response.category = 'syntax';
      response.lineNum = 4;
      response.message = 'Unclosed HTML tag structure.';
      response.gaugeSyntax = 40;
      response.studentTitle = 'Unclosed HTML Tag Structure';
      response.studentBadge = 'Compiler Obstacle 🧱';
      response.studentWhyItMatters = 'HTML structures are nested using tags. Forgetting to close structural containers like <code>&lt;p&gt;</code> or <code>&lt;div&gt;</code> breaks rendering alignment and leaks styles to surrounding text.';
      response.studentAnalogy = 'It\'s like opening a large umbrella indoors and never closing it. It stays open, blocking pathways and overlapping with other rooms!';
      response.hints = [
        "The web page structure is broken or layout elements are overlapping because a paragraph container is left open.",
        "HTML tags are like containers. When you open a container with <code>&lt;p&gt;</code>, you must seal it with <code>&lt;/p&gt;</code> to keep the content inside and prevent it from spilling into other tags.",
        "Add <code>&lt;/p&gt;</code> at the end of line 4 to close the paragraph before closing the outer <code>&lt;/div&gt;</code>."
      ];
    }
  }

  // CSS Checks
  if (lang === 'css') {
    if (code.includes('{') && !code.includes('}')) {
      response.hasError = true;
      response.category = 'syntax';
      response.lineNum = 2;
      response.message = 'Missing closing brace in CSS style rules block.';
      response.gaugeSyntax = 40;
      response.studentTitle = 'Missing CSS Selector Closing Brace';
      response.studentBadge = 'Compiler Obstacle 🧱';
      response.studentWhyItMatters = 'CSS styles are grouped inside curly braces. Forgetting the ending brace (<code>}</code>) causes parser warnings, applying succeeding selectors styles to the wrong element.';
      response.studentAnalogy = 'It\'s like packing suitcases for a trip but leaving them completely wide open. The contents spill out and mix up with other baggage!';
      response.hints = [
        "Your styles are not applying properly or are bleeding into other selectors because a rule block is missing its ending boundary.",
        "In CSS, selector rules are grouped inside curly braces <code>{}</code>. Forgetting the closing brace <code>}</code> is like forgetting to close a bracket; the computer thinks all subsequent code is part of the same rule.",
        "Go to the end of the <code>.card</code> styling block on line 6 and add a closing curly brace <code>}</code> on its own line."
      ];
    }
  }

  // TypeScript Checks
  if (lang === 'typescript') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      if (line.includes('"5"')) {
        response.hasError = true;
        response.category = 'syntax';
        response.lineNum = lineNum;
        response.message = 'TypeScript type mismatch. Expecting number, got string parameter.';
        response.gaugeSyntax = 30;
        response.studentTitle = 'TypeScript Type Mismatch';
        response.studentBadge = 'Crash Hazard 🛑';
        response.studentWhyItMatters = 'TypeScript enforces static type safety. You declared height as a <code>number</code> but passed a <code>string</code> ("5"). This causes a compilation crash!';
        response.studentAnalogy = 'It\'s like trying to plug a 3-prong European power plug into a standard US 2-prong wall outlet. The shapes do not match, so no current flows!';
        response.hints = [
          "The TypeScript compiler is blocking execution because you are passing a piece of text (string) into a slot that expects a number.",
          "TypeScript validates data types at build time. The function expects a <code>number</code> for width and height, but you are passing a <code>string</code> (<code>\"5\"</code>).",
          "Go to line 5. Find the function call <code>computeArea(10, \"5\")</code>. Remove the double quotes around the <code>5</code> so it is passed as a pure number."
        ];
        break;
      }
    }
  }

  // R Checks
  if (lang === 'r') {
    if (code.includes('c(10, 20)')) {
      response.hasError = true;
      response.category = 'logic';
      response.lineNum = 3;
      response.message = 'Vector length mismatch summation warning.';
      response.gaugeLogic = 45;
      response.studentTitle = 'R Vector Size Mismatch';
      response.studentBadge = 'Logic Defect ⚠️';
      response.studentWhyItMatters = 'In R, adding vectors of unequal length triggers vector recycling. The shorter vector is repeated to match the longer one. While this executes, it indicates a vector calculation mismatch!';
      response.studentAnalogy = 'Imagine pairing up students for a double-player game, but you have 3 boys and only 2 girls. You make one girl play twice, which makes the score calculation incorrect!';
      response.hints = [
        "R is showing a warning because you are adding two lists (vectors) of different sizes.",
        "When R adds vectors of unequal length, it recycles elements from the shorter vector. While R runs it, this usually indicates an unexpected mismatch in your data sizes.",
        "Look at the vector declaration on line 3. Make sure <code>vec2</code> has the same number of elements as <code>vec1</code> by adding a third number, like <code>c(10, 20, 30)</code>."
      ];
    }
  }

  // MATLAB Checks
  if (lang === 'matlab') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      if (line.includes('(0)')) {
        response.hasError = true;
        response.category = 'logic';
        response.lineNum = lineNum;
        response.message = 'Subscript indices must either be real positive integers or logicals.';
        response.gaugeLogic = 20;
        response.studentTitle = 'MATLAB 1-Indexing Violation';
        response.studentBadge = 'Crash Hazard 🛑';
        response.studentWhyItMatters = 'Unlike Python, C++, and Java, MATLAB is 1-indexed. Index 0 does not exist and throws a fatal runtime exception, crashing execution immediately!';
        response.studentAnalogy = 'It\'s like walking into a hotel and asking to stay in room #0. Rooms start at #1, so the receptionist stares at you blankly and throws you out!';
        response.hints = [
          "MATLAB crashes immediately with a fatal index exception because it's trying to access position 0 of an array.",
          "Unlike Python or Java, MATLAB does not have a 0th index. Vector indices start counting at 1. Think of it like a hotel where the first floor is Floor 1, not Floor 0!",
          "Go to line 4. Change <code>signals(0)</code> to <code>signals(1)</code> so it reads the very first signal measurement."
        ];
        break;
      }
    }
  }

  // Kotlin Checks
  if (lang === 'kotlin') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      if (line.includes('name.length')) {
        response.hasError = true;
        response.category = 'logic';
        response.lineNum = lineNum;
        response.message = 'Nullable property reference compile error.';
        response.gaugeLogic = 30;
        response.studentTitle = 'Kotlin Null Pointer Hazard';
        response.studentBadge = 'Crash Hazard 🛑';
        response.studentWhyItMatters = 'Kotlin is null-safe. If a variable is declared nullable (<code>String?</code>), you cannot access its properties directly because it might be null. You must use the safe-call operator (<code>?.</code>) or check for null.';
        response.studentAnalogy = 'It\'s like opening a package that might be empty and immediately trying to read the letter inside. If the box is empty, you get a crash!';
        response.hints = [
          "The Kotlin compiler blocks your code because you are trying to access a property on a variable that might be null (empty).",
          "Kotlin has a feature called Null Safety. If a variable can be null (marked with <code>?</code>), Kotlin forces you to check it first so your app doesn't crash on an empty value.",
          "Go to line 4. Use the safe-call operator <code>?.</code> instead of <code>.</code> when calling length, making it <code>name?.length</code>."
        ];
        break;
      }
    }
  }

  // Swift Checks
  if (lang === 'swift') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      if (line.includes('studentGrade + 5')) {
        response.hasError = true;
        response.category = 'logic';
        response.lineNum = lineNum;
        response.message = 'Optional unwrapping compile warning.';
        response.gaugeLogic = 35;
        response.studentTitle = 'Swift Optional Unwrapped Error';
        response.studentBadge = 'Crash Hazard 🛑';
        response.studentWhyItMatters = 'Swift optionals must be safely unwrapped before performing mathematical operations. You cannot add a number directly to an optional variable.';
        response.studentAnalogy = 'It\'s like having a closed box that might contain $85, and trying to buy a $90 item with the box itself. You must open the box first to get the cash!';
        response.hints = [
          "The Swift compiler is rejecting your code because you're trying to add a number to an optional variable directly.",
          "An optional is like a sealed parcel. It might contain a value, or it might be empty (nil). Swift won't let you perform arithmetic on a parcel; you must unwrap it first to get the value inside!",
          "Provide a fallback value using the nil-coalescing operator <code>??</code>. Change <code>studentGrade</code> to <code>(studentGrade ?? 0)</code> on line 4."
        ];
        break;
      }
    }
  }

  // PHP Checks
  if (lang === 'php') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      if (line.includes('username =') && !line.includes('$username')) {
        response.hasError = true;
        response.category = 'syntax';
        response.lineNum = lineNum;
        response.message = 'Variable declaration missing leading dollar ($) prefix.';
        response.gaugeSyntax = 25;
        response.studentTitle = 'Missing PHP Variable Prefix';
        response.studentBadge = 'Compiler Obstacle 🧱';
        response.studentWhyItMatters = 'PHP requires all variables to start with a dollar sign (<code>$</code>). Forgetting this causes the compiler to treat the word as an undefined constant.';
        response.studentAnalogy = 'It\'s like writing a name but forgetting to capitalize it. The parser treats it like a generic word rather than identifying the variable!';
        response.hints = [
          "The PHP engine fails to parse because it encounters a word that looks like a constant instead of a variable.",
          "In PHP, every variable name MUST start with a dollar sign <code>$</code>. This tells PHP: 'Hey, this is a container storing a value, not a built-in keyword or constant!'",
          "Go to line 3. Prefix the variable <code>username</code> with a dollar sign, so it becomes <code>$username = \"tamil\";</code>."
        ];
        break;
      }
    }
  }

  // Generic Checks (Executed if no specific template-based error is flagged yet)
  if (!response.hasError) {
    // 1. Bracket Mismatch Checker
    const bracketCheck = (() => {
      const stack = [];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        let cleanLine = line;
        if (line.includes('//')) cleanLine = line.split('//')[0];
        if (line.includes('#')) cleanLine = line.split('#')[0];
        if (line.includes('--')) cleanLine = line.split('--')[0];
        
        for (let j = 0; j < cleanLine.length; j++) {
          const char = cleanLine[j];
          if (char === '(' || char === '[' || char === '{') {
            stack.push({ char, lineNum: i + 1 });
          } else if (char === ')' || char === ']' || char === '}') {
            if (stack.length === 0) {
              return { hasError: true, lineNum: i + 1, char, type: 'extra_close' };
            }
            const top = stack.pop();
            if (
              (char === ')' && top.char !== '(') ||
              (char === ']' && top.char !== '[') ||
              (char === '}' && top.char !== '{')
            ) {
              return { hasError: true, lineNum: i + 1, char, type: 'mismatch', expected: top.char };
            }
          }
        }
      }
      if (stack.length > 0) {
        const top = stack[0];
        return { hasError: true, lineNum: top.lineNum, char: top.char, type: 'unclosed' };
      }
      return { hasError: false };
    })();

    if (bracketCheck.hasError) {
      response.hasError = true;
      response.category = 'syntax';
      response.lineNum = bracketCheck.lineNum;
      response.gaugeSyntax = 30;
      response.studentTitle = 'Unbalanced Brackets';
      response.studentBadge = 'Compiler Obstacle 🧱';
      
      if (bracketCheck.type === 'unclosed') {
        response.message = `SyntaxError: unclosed bracket '${bracketCheck.char}' detected starting on line ${bracketCheck.lineNum}.`;
        response.studentWhyItMatters = `Your code contains an open bracket <code>${bracketCheck.char}</code> that is never closed. Compilers and interpreters get lost trying to find where the code block ends!`;
        response.studentAnalogy = 'It\'s like opening a box and forgetting to close it. The contents spill out, and the next instructions get mixed up inside!';
        response.hints = [
          `The program is failing because there is an open bracket <code>${bracketCheck.char}</code> that does not have a matching closing bracket.`,
          "In programming, brackets must always come in matching pairs, like left and right shoes: you can't go without one!",
          `Go to line ${bracketCheck.lineNum} (or the end of the block). Ensure that every open <code>${bracketCheck.char}</code> has a corresponding closing partner.`
        ];
      } else if (bracketCheck.type === 'extra_close') {
        response.message = `SyntaxError: unexpected extra closing bracket '${bracketCheck.char}' detected on line ${bracketCheck.lineNum}.`;
        response.studentWhyItMatters = `Your code contains an extra closing bracket <code>${bracketCheck.char}</code> that was never opened. This confuses the compiler because it marks the end of a block that doesn't exist!`;
        response.studentAnalogy = 'It\'s like trying to lock a door that was never built. The key turns in empty air, and you get stuck!';
        response.hints = [
          `The compiler encountered an extra closing bracket <code>${bracketCheck.char}</code> on line ${bracketCheck.lineNum} with no matching opening bracket.`,
          "Brackets act as borders. An extra closing bracket ends the block early, leaving the rest of your instructions stranded outside.",
          `Go to line ${bracketCheck.lineNum}. Remove the extra closing <code>${bracketCheck.char}</code> or add its opening counterpart earlier.`
        ];
      } else {
        response.message = `SyntaxError: mismatched brackets. Expected closing partner for '${bracketCheck.expected}', but got '${bracketCheck.char}' on line ${bracketCheck.lineNum}.`;
        response.studentWhyItMatters = `You closed a block with the wrong bracket type (closed <code>${bracketCheck.expected}</code> using <code>${bracketCheck.char}</code>). The syntax parser expected the matching partner!`;
        response.studentAnalogy = 'It\'s like putting a lid on a pot, but using a square box lid instead of the round pot cover. It just doesn\'t seal!';
        response.hints = [
          `A mismatch was found: you opened a block with <code>${bracketCheck.expected}</code> but attempted to close it with <code>${bracketCheck.char}</code> on line ${bracketCheck.lineNum}.`,
          "Ensure that curly braces <code>{}</code>, square brackets <code>[]</code>, and parentheses <code>()</code> are never mixed up.",
          `Go to line ${bracketCheck.lineNum}. Change the closing bracket <code>${bracketCheck.char}</code> to the correct partner <code>${bracketCheck.expected === '(' ? ')' : bracketCheck.expected === '[' ? ']' : '}'}</code>.`
        ];
      }
    }
  }

  // 2. Conditional Assignment Checker (Generic)
  if (!response.hasError && lang !== 'sql' && lang !== 'html' && lang !== 'css') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      const trimmed = line.trim();
      
      if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('--')) continue;
      
      if (/\b(if|while|elif)\b/.test(trimmed)) {
        if (trimmed.includes('=') && 
            !trimmed.includes('==') && 
            !trimmed.includes('!=') && 
            !trimmed.includes('<=') && 
            !trimmed.includes('>=') && 
            !trimmed.includes('+=') && 
            !trimmed.includes('-=') && 
            !trimmed.includes('=>')) {
          response.hasError = true;
          response.category = 'logic';
          response.lineNum = lineNum;
          response.message = 'Assignment operator (=) used inside conditional statement. Expected evaluation comparison.';
          response.gaugeLogic = 40;
          response.studentTitle = 'Condition Assignment Trap';
          response.studentBadge = 'Logic Defect ⚠️';
          response.studentWhyItMatters = 'You used a single equals sign (<code>=</code>) inside a conditional check. A single equals sign assigns a value, which will always evaluate to true or overwrite your variables! To compare values, you must use comparison operators (like <code>==</code> or <code>===</code>).';
          response.studentAnalogy = 'It\'s like asking: "Is this door open?" but instead of checking, you kick the door open yourself. You forced the door to open instead of checking its state!';
          response.hints = [
            "The program is overwriting the value of your check condition instead of checking if it is true. The condition is always evaluating to the assigned number.",
            "A single equals sign (<code>=</code>) is for saving values. To check if two things are identical, programming languages require comparison operators like <code>==</code>.",
            `Look at line ${lineNum}. Replace the single equals <code>=</code> with a comparison operator like <code>==</code>.`
          ];
          break;
        }
      }
    }
  }

  // 3. Division by Zero Checker (Generic)
  if (!response.hasError) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      const cleanLine = line.split('//')[0].split('#')[0].split('--')[0];
      
      if (/\/\s*0\b/.test(cleanLine)) {
        response.hasError = true;
        response.category = 'logic';
        response.lineNum = lineNum;
        response.message = 'Division by zero detected. Divisor cannot evaluate to zero.';
        response.gaugeLogic = 30;
        response.studentTitle = 'Division by Zero';
        response.studentBadge = 'Crash Hazard 🛑';
        response.studentWhyItMatters = 'Your program is attempting to divide a number by zero. Mathematically, division by zero is undefined, and in programming, it causes immediate system crashes (like ArithmeticException in Java).';
        response.studentAnalogy = 'Imagine trying to share 10 cupcakes among exactly 0 people. Who gets the cupcakes? The question itself is impossible, so the universe collapses!';
        response.hints = [
          "The program will crash at runtime because it is trying to divide a value by zero.",
          "Dividing by zero is mathematically impossible. The computer cannot calculate this and throws an error immediately.",
          `Go to line ${lineNum}. Ensure the denominator is changed to a non-zero value, or wrap it in a guard check.`
        ];
        break;
      }
    }
  }

  // 4. Performance check for generic nested loops
  if (!response.hasError && loopNesting >= 2) {
    response.hasError = true;
    response.category = 'performance';
    response.message = 'Inefficient nested loop O(N^2) complexity detected.';
    response.gaugePerformance = 40;
    response.studentTitle = 'Nested Loops Bottleneck';
    response.studentBadge = 'Performance Lag ⚡';
    response.studentWhyItMatters = 'You are using nested loops, which means the outer loop runs N times, and for each iteration, the inner loop runs N times. This results in quadratic O(N²) execution. For larger inputs, this will run extremely slowly!';
    response.studentAnalogy = 'Imagine searching for a student in a school by checking every single student one by one. Instead, you could look up their classroom in a central directory office (a dictionary/hash map!) instantly.';
    response.hints = [
      "The code contains multiple nested loops, which can make it run very slowly as the size of the inputs grows.",
      "Nested loops process every pair of items, resulting in quadratic \(O(N^2)\) operations. Try to see if you can solve it in a single pass using a hash map or sorting.",
      "Look at your loop structures. Can you store elements in a set or dictionary to perform lookup checks in \(O(1)\) time instead of nesting another loop?"
    ];
  }

  // If in Challenge Mode and Code passes, verify against solution patterns
  if (state.activeChallenge && !response.hasError) {
    const isCorrect = verifyChallengeSolution(code, state.activeChallenge);
    if (!isCorrect) {
      response.hasError = true;
      response.category = 'logic';
      response.message = 'Incorrect Solution. While the syntax is valid, the logic does not satisfy the challenge rules.';
      response.gaugeLogic = 50;
      response.studentTitle = 'Incorrect Logical Return';
      response.studentBadge = 'Logic Defect ⚠️';
      response.studentWhyItMatters = 'Although your syntax is completely correct, the program logic still fails to satisfy the requirements of the challenge.';
      response.studentAnalogy = 'It\'s like building a car that starts and runs perfectly, but the steering wheel is connected backwards. The mechanics are fine, but the destination is wrong!';
      response.hints = state.activeChallenge.hints;
    }
  }

  return response;
}

function verifyChallengeSolution(code, challenge) {
  // Simple check: does the code NOT match the buggy pattern, and matches expected fix regex
  if (challenge.id === 'ch1') {
    // Valid Parentheses: Must return stack.length === 0
    return challenge.solutionRegex.some(rx => rx.test(code));
  }
  if (challenge.id === 'ch2') {
    // Two Sum: Must not use nested loop OR must use seen dictionary
    const lines = code.split('\n');
    let loopCount = 0;
    lines.forEach(l => {
      if (l.includes('for ') || l.includes('while ')) loopCount++;
    });
    return loopCount === 1 && challenge.solutionRegex.some(rx => rx.test(code));
  }
  if (challenge.id === 'ch3') {
    // Java Array boundary: must change <= to <
    return challenge.solutionRegex.some(rx => rx.test(code));
  }
  if (challenge.id === 'ch4') {
    // C++ Counter loop: must include decrement
    return challenge.solutionRegex.some(rx => rx.test(code));
  }
  if (challenge.id === 'ch5') {
    // Fibonacci memoization: must contain memo/cache
    return challenge.solutionRegex.some(rx => rx.test(code));
  }
  return true;
}

function applyDiagnosticToUI(diag) {
  // Mentor update
  const statusEl = document.getElementById('mentor-status');
  const pulseEl = document.getElementById('mentor-pulse');
  
  if (diag.hasError) {
    if (statusEl) statusEl.textContent = `Defect Found! (${diag.category.toUpperCase()})`;
    if (pulseEl) {
      pulseEl.className = 'mentor-pulse';
      pulseEl.style.borderColor = 'var(--accent-red)';
    }
    showToast(`${diag.category.toUpperCase()} defect detected! Check hints.`, 'error');
    
    // Expand drawer and set critical badge
    updateAIDrawerStatus(true, diag.studentTitle);
    openAIDrawer();
  } else {
    if (statusEl) statusEl.textContent = 'All checks passed! Great job.';
    if (pulseEl) {
      pulseEl.className = 'mentor-pulse';
      pulseEl.style.borderColor = 'var(--accent-green)';
    }
    showToast('Code is correct and optimized!', 'success');
    
    // Collapse drawer and set healthy badge
    updateAIDrawerStatus(false);
    closeAIDrawer();
  }

  // Update gauges
  updateGauge('gauge-syntax', diag.gaugeSyntax);
  updateGauge('gauge-logic', diag.gaugeLogic);
  updateGauge('gauge-performance', diag.gaugePerformance);

  // Apply error highlights and floating inline editor labels
  const highlightOverlay = document.getElementById('error-highlight-overlay');
  
  // Remove any existing inline warnings in the overlay
  const existingWarning = highlightOverlay.querySelector('.editor-inline-warning');
  if (existingWarning) {
    existingWarning.remove();
  }

  if (diag.hasError && diag.lineNum) {
    highlightOverlay.dataset.lineNum = diag.lineNum;
    updateOverlayPosition();
    
    // Add floating warning tag
    const inlineTag = document.createElement('div');
    inlineTag.className = 'editor-inline-warning';
    inlineTag.innerHTML = `<span>⚠️ L${diag.lineNum}: ${diag.studentTitle}</span>`;
    highlightOverlay.appendChild(inlineTag);
  } else {
    highlightOverlay.style.display = 'none';
    highlightOverlay.dataset.lineNum = '';
  }

  // Render Student-Friendly Summary Card
  const studentContainer = document.getElementById('student-alert-container');
  if (diag.hasError) {
    studentContainer.style.display = 'block';
    studentContainer.innerHTML = `
      <div class="student-alert-card">
        <div class="student-alert-header">
          <span class="student-alert-badge danger">${diag.studentBadge}</span>
          <h4 class="student-alert-title">${diag.studentTitle}</h4>
        </div>
        <div class="student-alert-body">
          <p style="margin-bottom: 0.55rem; line-height: 1.45;">${diag.studentWhyItMatters}</p>
          <div class="analogy-box">
            <div class="analogy-icon">💡</div>
            <div class="analogy-text">
              <div class="analogy-title">Analogy Corner</div>
              <div>${diag.studentAnalogy}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    studentContainer.style.display = 'none';
    studentContainer.innerHTML = '';
  }

  // Generate Hints
  const hintContainer = document.getElementById('hint-list-container');
  let hintHtml = '';
  
  diag.hints.forEach((hint, idx) => {
    const key = state.activeChallenge ? state.activeChallenge.id : 'temp';
    const isUnlocked = state.unlockedHints[key] && state.unlockedHints[key].has(idx);
    const stepTitle = idx === 0 ? '🔍 Step 1: Spot the Symptom' : idx === 1 ? '🧠 Step 2: Understand the Concept' : '🛠️ Step 3: How to Fix It';
    
    hintHtml += `
      <div class="hint-item ${isUnlocked ? 'unlocked' : ''}">
        <div class="hint-header" onclick="toggleHint('${key}', ${idx})">
          <h4>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            ${stepTitle}
          </h4>
          <span class="hint-unlock-badge ${isUnlocked ? 'unlocked' : 'locked'}">
            ${isUnlocked ? 'Revealed' : 'Unlock (Requires -10 XP)'}
          </span>
        </div>
        <div class="hint-content">
          <p>${hint}</p>
        </div>
      </div>
    `;
  });
  hintContainer.innerHTML = hintHtml;

  // Generate Line Explainer list
  const explainerContainer = document.getElementById('line-explainer-container');
  let explHtml = '<div class="line-explanations">';
  
  Object.keys(diag.lineExplains).forEach(lineNum => {
    const isActive = diag.hasError && diag.lineNum === parseInt(lineNum);
    explHtml += `
      <div class="line-explain-item ${isActive ? 'active' : ''}" onclick="highlightLine(${lineNum})">
        <span class="line-explain-num">L${lineNum}</span>
        <span class="line-explain-text">${diag.lineExplains[lineNum]}</span>
      </div>
    `;
  });
  explHtml += '</div>';
  explainerContainer.innerHTML = explHtml;

  // Generate Complexity Bench details
  const complexityContainer = document.getElementById('complexity-bench-container');
  complexityContainer.innerHTML = `
    <div class="complexity-card">
      <h4>Time Complexity</h4>
      <div class="complexity-value">${diag.timeComplexity}</div>
    </div>
    <div class="complexity-card">
      <h4>Space Complexity</h4>
      <div class="complexity-value">${diag.spaceComplexity}</div>
    </div>
    <div class="optimization-panel">
      <h4 style="display:flex; align-items:center; gap: 0.5rem;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
        Analysis Summary
      </h4>
      <p style="font-size:0.8rem; color: var(--text-secondary); line-height:1.4; margin-bottom: 1rem;">
        ${diag.complexityExplanation}
      </p>
      
      <h4>Optimization Suggestion</h4>
      <p class="optimization-tip">${diag.optimizationTip}</p>
    </div>
  `;
}

function updateGauge(gaugeId, val) {
  const el = document.getElementById(gaugeId);
  if (!el) return;
  el.textContent = `${val}%`;
  el.className = '';
  
  if (val >= 90) el.className = 'healthy';
  else if (val >= 50) el.className = 'warning';
  else el.className = 'critical';
}

function highlightLine(lineNum) {
  const textarea = document.getElementById('code-textarea');
  const lines = textarea.value.split('\n');
  
  // Calculate selection coordinates to highlight
  let startOffset = 0;
  for (let i = 0; i < lineNum - 1; i++) {
    startOffset += lines[i].length + 1; // +1 for newline character
  }
  const endOffset = startOffset + lines[lineNum - 1].length;
  
  textarea.focus();
  textarea.setSelectionRange(startOffset, endOffset);
  
  // Align highlighting overlay
  const highlightOverlay = document.getElementById('error-highlight-overlay');
  highlightOverlay.style.display = 'block';
  highlightOverlay.style.top = `${(lineNum - 1) * 1.6 + 1.0}rem`;
}

function toggleHint(key, index) {
  if (!state.unlockedHints[key]) {
    state.unlockedHints[key] = new Set();
  }
  
  if (state.unlockedHints[key].has(index)) {
    // Already unlocked, ignore
    return;
  }
  
  // Charge user XP for unlocking
  if (state.xp >= 10) {
    state.xp -= 10;
    state.unlockedHints[key].add(index);
    updateXPBadge();
    saveState();
    
    // Re-run applying current diagnostics to refresh UI states
    const code = document.getElementById('code-textarea').value;
    const diag = runDiagnostics(code, state.currentLanguage);
    applyDiagnosticToUI(diag);
    showToast('Hint unlocked! -10 XP', 'warning');
  } else {
    showToast('Insufficient XP to unlock hints!', 'error');
  }
}

// Challenges Controller
function renderChallenges() {
  const grid = document.getElementById('challenges-grid');
  let html = '';
  
  CHALLENGES.forEach(ch => {
    html += `
      <div class="glass-card challenge-card ${ch.difficulty}" id="card-${ch.id}">
        <span class="challenge-badge">${ch.difficulty.toUpperCase()}</span>
        <div style="font-size: 0.75rem; color: var(--accent-purple); font-family: var(--font-mono); font-weight:600;">
          ${ch.language.toUpperCase()}
        </div>
        <h3 class="challenge-title">${ch.title}</h3>
        <p class="challenge-desc">${ch.description.substring(0, 110)}...</p>
        
        <div class="challenge-footer">
          <div class="challenge-tags">
            ${ch.tags.map(t => `<span class="tag">${t}</span>`).join('')}
          </div>
          <button class="challenge-solve-btn" onclick="startChallenge('${ch.id}')">Solve</button>
        </div>
      </div>
    `;
  });
  grid.innerHTML = html;

  // Add click listeners to filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filter = btn.getAttribute('data-filter');
      filterChallenges(filter);
    });
  });
}

function filterChallenges(difficulty) {
  CHALLENGES.forEach(ch => {
    const card = document.getElementById(`card-${ch.id}`);
    if (difficulty === 'all' || ch.difficulty === difficulty) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
}

function startChallenge(id) {
  const ch = CHALLENGES.find(c => c.id === id);
  if (!ch) return;

  state.activeChallenge = ch;
  state.currentLanguage = ch.language;
  
  // Set language selector in editor
  document.getElementById('editor-lang-select').value = ch.language;
  
  // Load buggy code to editor
  textareaVal(ch.buggyCode);
  clearAnalysisViews();
  
  // Open details modal
  const modalHtml = `
    <div style="border-left: 4px solid var(--accent-cyan); padding-left: 1rem; margin-bottom: 1.5rem;">
      <h4 style="color: var(--accent-cyan); margin-bottom: 0.25rem;">Description</h4>
      <p style="font-size: 0.9rem; color: var(--text-main); line-height: 1.5;">${ch.description}</p>
    </div>
    <div style="background: var(--bg-tertiary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
      <h4 style="font-size: 0.85rem; color: var(--accent-purple); margin-bottom: 0.5rem; display:flex; align-items:center; gap:0.5rem;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
        Reward Metrics
      </h4>
      <p style="font-size: 0.85rem; color: var(--text-secondary);">Completing this challenge awards <strong style="color:var(--accent-green); font-size:1rem;">+${ch.xpReward} XP</strong>.</p>
    </div>
  `;
  
  const footerHtml = `
    <button class="editor-btn" onclick="closeModal()">Review Requirements</button>
    <button class="editor-btn primary" onclick="closeModal(); switchTab('workspace')">Start Debugging</button>
  `;

  openModal(`Challenge: ${ch.title}`, modalHtml, footerHtml);
}

function handleChallengeSuccess() {
  const ch = state.activeChallenge;
  if (!ch) return;

  state.xp += ch.xpReward;
  updateXPBadge();
  
  // Boost relevant skills
  state.skills.syntax = Math.min(100, state.skills.syntax + 5);
  state.skills.logic = Math.min(100, state.skills.logic + 6);
  state.skills.complexity = Math.min(100, state.skills.complexity + 4);
  state.skills.optimization = Math.min(100, state.skills.optimization + 5);

  const modalHtml = `
    <div style="text-align: center; padding: 1.5rem 0;">
      <div style="width: 80px; height: 80px; background: var(--accent-green-glow); border: 2px solid var(--accent-green); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 3rem; margin: 0 auto 1.5rem auto; box-shadow: 0 0 20px rgba(0,255,135,0.3);">
        ✓
      </div>
      <h2 style="font-family: var(--font-display); font-size: 1.75rem; margin-bottom: 0.5rem; color: var(--accent-green);">Challenge Solved!</h2>
      <p style="color: var(--text-secondary); max-width: 450px; margin: 0 auto 1.5rem auto; line-height:1.5;">
        Awesome! You successfully refactored the codebase and optimized diagnostic flaws.
      </p>
      <div style="display:inline-block; padding: 0.5rem 1.5rem; background: var(--bg-tertiary); border:1px solid var(--border-color); border-radius: 20px; font-weight:700; color: var(--accent-green);">
        +${ch.xpReward} XP earned!
      </div>
    </div>
  `;

  const footerHtml = `
    <button class="editor-btn primary" onclick="closeModal(); switchTab('challenges')">Explore Challenges</button>
  `;

  openModal('System Optimization Complete', modalHtml, footerHtml);
  
  // Reset active state
  state.activeChallenge = null;
}

// Interview Prep Hub
function renderPrepTracks() {
  const container = document.getElementById('prep-tracks-grid');
  if (!container) return;
  let html = '';
  
  PREP_TRACKS.forEach(track => {
    html += `
      <div class="glass-card prep-card">
        <div class="prep-img-placeholder">${track.icon}</div>
        <div class="prep-info">
          <div>
            <h3>${track.title}</h3>
            <p>${track.description}</p>
          </div>
          <div>
            <div class="prep-progress-bar">
              <div class="prep-progress-fill" style="width: ${track.progress}%;"></div>
            </div>
            <div class="prep-footer">
              <span>${track.progress}% Complete</span>
              <button class="prep-start-btn" onclick="startPrepTrack('${track.id}')">
                ${track.progress === 0 ? 'Start Module' : 'Resume'} →
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  });
  container.innerHTML = html;
}

// ==========================================
// W3Schools-Style Tutorials & Preview System
// ==========================================

const TUTORIALS = {
  html: [
    { id: 'html_intro', title: 'HTML Intro' },
    { id: 'html_basic', title: 'HTML Basic' },
    { id: 'html_elements', title: 'HTML Elements' },
    { id: 'html_attributes', title: 'HTML Attributes' },
    { id: 'html_headings', title: 'HTML Headings' },
    { id: 'html_paragraphs', title: 'HTML Paragraphs' },
    { id: 'html_styles', title: 'HTML Styles' },
    { id: 'html_formatting', title: 'HTML Formatting' },
    { id: 'html_colors', title: 'HTML Colors' },
    { id: 'html_css', title: 'HTML CSS' },
    { id: 'html_links', title: 'HTML Links' },
    { id: 'html_images', title: 'HTML Images' },
    { id: 'html_tables', title: 'HTML Tables' },
    { id: 'html_lists', title: 'HTML Lists' },
    { id: 'html_classes', title: 'HTML Classes' },
    { id: 'html_id', title: 'HTML Id' },
    { id: 'html_js', title: 'HTML JavaScript' }
  ],
  css: [
    { id: 'css_intro', title: 'CSS Intro' },
    { id: 'css_syntax', title: 'CSS Syntax' },
    { id: 'css_selectors', title: 'CSS Selectors' },
    { id: 'css_colors', title: 'CSS Colors' },
    { id: 'css_backgrounds', title: 'CSS Backgrounds' },
    { id: 'css_borders', title: 'CSS Borders' },
    { id: 'css_margins', title: 'CSS Margins' },
    { id: 'css_padding', title: 'CSS Padding' },
    { id: 'css_dimension', title: 'CSS Height/Width' },
    { id: 'css_boxmodel', title: 'CSS Box Model' },
    { id: 'css_text', title: 'CSS Text' },
    { id: 'css_fonts', title: 'CSS Fonts' },
    { id: 'css_links', title: 'CSS Links' },
    { id: 'css_display', title: 'CSS Display' }
  ],
  javascript: [
    { id: 'js_intro', title: 'JS Intro' },
    { id: 'js_where', title: 'JS Where To' },
    { id: 'js_output', title: 'JS Output' },
    { id: 'js_statements', title: 'JS Statements' },
    { id: 'js_syntax', title: 'JS Syntax' },
    { id: 'js_comments', title: 'JS Comments' },
    { id: 'js_variables', title: 'JS Variables' },
    { id: 'js_let', title: 'JS Let' },
    { id: 'js_const', title: 'JS Const' },
    { id: 'js_operators', title: 'JS Operators' },
    { id: 'js_datatypes', title: 'JS Data Types' },
    { id: 'js_functions', title: 'JS Functions' },
    { id: 'js_objects', title: 'JS Objects' },
    { id: 'js_events', title: 'JS Events' }
  ],
  python: [
    { id: 'python_intro', title: 'Python Intro' },
    { id: 'python_getstarted', title: 'Python Get Started' },
    { id: 'python_syntax', title: 'Python Syntax' },
    { id: 'python_comments', title: 'Python Comments' },
    { id: 'python_variables', title: 'Python Variables' },
    { id: 'python_datatypes', title: 'Python Data Types' },
    { id: 'python_numbers', title: 'Python Numbers' },
    { id: 'python_casting', title: 'Python Casting' },
    { id: 'python_strings', title: 'Python Strings' },
    { id: 'python_operators', title: 'Python Operators' },
    { id: 'python_lists', title: 'Python Lists' },
    { id: 'python_if_else', title: 'Python If...Else' },
    { id: 'python_loops', title: 'Python Loops' },
    { id: 'python_functions', title: 'Python Functions' }
  ],
  sql: [
    { id: 'sql_intro', title: 'SQL Intro' },
    { id: 'sql_syntax', title: 'SQL Syntax' },
    { id: 'sql_select', title: 'SQL Select' },
    { id: 'sql_distinct', title: 'SQL Select Distinct' },
    { id: 'sql_where', title: 'SQL Where' },
    { id: 'sql_and_or', title: 'SQL And/Or/Not' },
    { id: 'sql_order', title: 'SQL Order By' },
    { id: 'sql_insert', title: 'SQL Insert Into' },
    { id: 'sql_update', title: 'SQL Update' },
    { id: 'sql_delete', title: 'SQL Delete' }
  ],
  r: [
    { id: 'r_intro', title: 'R Intro' },
    { id: 'r_getstarted', title: 'R Get Started' },
    { id: 'r_syntax', title: 'R Syntax' },
    { id: 'r_comments', title: 'R Comments' },
    { id: 'r_variables', title: 'R Variables' },
    { id: 'r_datatypes', title: 'R Data Types' },
    { id: 'r_vectors', title: 'R Vectors' },
    { id: 'r_lists', title: 'R Lists' },
    { id: 'r_matrices', title: 'R Matrices' }
  ],
  java: [
    { id: 'java_intro', title: 'Java Intro' },
    { id: 'java_syntax', title: 'Java Syntax' },
    { id: 'java_output', title: 'Java Output' },
    { id: 'java_variables', title: 'Java Variables' },
    { id: 'java_datatypes', title: 'Java Data Types' },
    { id: 'java_operators', title: 'Java Operators' },
    { id: 'java_strings', title: 'Java Strings' },
    { id: 'java_math', title: 'Java Math' },
    { id: 'java_if_else', title: 'Java If...Else' }
  ],
  cpp: [
    { id: 'cpp_intro', title: 'C++ Intro' },
    { id: 'cpp_syntax', title: 'C++ Syntax' },
    { id: 'cpp_output', title: 'C++ Output' },
    { id: 'cpp_variables', title: 'C++ Variables' },
    { id: 'cpp_userinput', title: 'C++ User Input' },
    { id: 'cpp_operators', title: 'C++ Operators' },
    { id: 'cpp_strings', title: 'C++ Strings' }
  ],
  c: [
    { id: 'c_intro', title: 'C Intro' },
    { id: 'c_syntax', title: 'C Syntax' },
    { id: 'c_variables', title: 'C Variables' },
    { id: 'c_operators', title: 'C Operators' },
    { id: 'c_if_else', title: 'C If...Else' },
    { id: 'c_loops', title: 'C Loops' }
  ],
  csharp: [
    { id: 'csharp_intro', title: 'C# Intro' },
    { id: 'csharp_syntax', title: 'C# Syntax' },
    { id: 'csharp_output', title: 'C# Output' },
    { id: 'csharp_variables', title: 'C# Variables' },
    { id: 'csharp_operators', title: 'C# Operators' },
    { id: 'csharp_strings', title: 'C# Strings' }
  ],
  typescript: [
    { id: 'ts_intro', title: 'TypeScript Intro' },
    { id: 'ts_types', title: 'TypeScript Types' },
    { id: 'ts_variables', title: 'TypeScript Variables' },
    { id: 'ts_functions', title: 'TypeScript Functions' },
    { id: 'ts_classes', title: 'TypeScript Classes' }
  ],
  matlab: [
    { id: 'matlab_intro', title: 'MATLAB Intro' },
    { id: 'matlab_syntax', title: 'MATLAB Syntax' },
    { id: 'matlab_variables', title: 'MATLAB Variables' },
    { id: 'matlab_matrices', title: 'MATLAB Matrices' },
    { id: 'matlab_plotting', title: 'MATLAB Plotting' }
  ],
  kotlin: [
    { id: 'kotlin_intro', title: 'Kotlin Intro' },
    { id: 'kotlin_variables', title: 'Kotlin Variables' },
    { id: 'kotlin_datatypes', title: 'Kotlin Data Types' },
    { id: 'kotlin_operators', title: 'Kotlin Operators' },
    { id: 'kotlin_strings', title: 'Kotlin Strings' }
  ],
  swift: [
    { id: 'swift_intro', title: 'Swift Intro' },
    { id: 'swift_variables', title: 'Swift Variables' },
    { id: 'swift_operators', title: 'Swift Operators' },
    { id: 'swift_strings', title: 'Swift Strings' }
  ],
  php: [
    { id: 'php_intro', title: 'PHP Intro' },
    { id: 'php_syntax', title: 'PHP Syntax' },
    { id: 'php_variables', title: 'PHP Variables' },
    { id: 'php_echo', title: 'PHP Echo/Print' },
    { id: 'php_operators', title: 'PHP Operators' }
  ]
};


function initTutorials() {
  renderTutorialSidebar();
  selectTutorialLanguage(state.activeTutorialLang);
}

function selectTutorialLanguage(lang) {
  // Update subtopbar scroll active class
  document.querySelectorAll('.subnav-link').forEach(link => {
    if (link.getAttribute('data-lang') === lang) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Toggle sidebars display (headers and lists)
  const languages = [
    'html', 'css', 'javascript', 'python', 'sql', 'r',
    'java', 'cpp', 'c', 'csharp', 'typescript', 'matlab', 'kotlin', 'swift', 'php'
  ];
  languages.forEach(l => {
    const listDiv = document.getElementById(`sidebar-${l}-chapters`);
    if (listDiv) {
      const header = listDiv.previousElementSibling;
      if (l === lang) {
        listDiv.style.display = 'flex';
        if (header) header.style.display = 'block';
      } else {
        listDiv.style.display = 'none';
        if (header) header.style.display = 'none';
      }
    }
  });

  // Load the first chapter of the language
  const chapList = TUTORIALS[lang];
  if (chapList && chapList.length > 0) {
    loadTutorialChapter(lang, chapList[0].id);
  }
}

function renderTutorialSidebar() {
  const languages = [
    'html', 'css', 'javascript', 'python', 'sql', 'r',
    'java', 'cpp', 'c', 'csharp', 'typescript', 'matlab', 'kotlin', 'swift', 'php'
  ];
  languages.forEach(lang => {
    const sidebarContainer = document.getElementById(`sidebar-${lang}-chapters`);
    if (!sidebarContainer) return;
    
    let html = '';
    TUTORIALS[lang].forEach(chap => {
      const isActive = state.activeTutorialChapter === chap.id;
      html += `<button class="chapter-btn ${isActive ? 'active' : ''}" onclick="loadTutorialChapter('${lang}', '${chap.id}')">${chap.title}</button>`;
    });
    sidebarContainer.innerHTML = html;
  });
}

function loadTutorialChapter(lang, chapId) {
  state.activeTutorialLang = lang;
  state.activeTutorialChapter = chapId;
  
  // Highlight active chapter
  document.querySelectorAll('.chapter-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  const chaptersList = TUTORIALS[lang];
  if (!chaptersList) return;
  const briefChap = chaptersList.find(c => c.id === chapId);
  if (!briefChap) return;
  
  // Generate content dynamically using the dynamic engine!
  const chap = generateTutorialContent(lang, briefChap.title);
  const displayContainer = document.getElementById('tutorial-display-content');
  if (!chap || !displayContainer) return;
  
  displayContainer.innerHTML = `
    <div class="tutorial-title-row">
      <h2>${chap.title}</h2>
      <span class="tag" style="background:var(--w3-green-glow); color:var(--w3-green); border:1px solid var(--w3-border); padding: 0.25rem 0.75rem; border-radius: 12px; font-weight:600;">
        ${chap.section}
      </span>
    </div>
    <div class="tutorial-content">
      <p>${chap.content}</p>
    </div>
    <div class="tutorial-example-card">
      <div class="tutorial-example-header">
        <span>Example Sandbox Snippet</span>
        <span style="font-family:var(--w3-font-mono); color:var(--w3-green); font-weight: 700;">${lang.toUpperCase()}</span>
      </div>
      <pre class="tutorial-example-code"><code>${escapeHTML(chap.exampleCode)}</code></pre>
      <button class="try-btn" onclick="tryItYourself(\`${escapeTemplateLiteral(chap.exampleCode)}\`, '${lang}')">
        Try it Yourself &raquo;
      </button>
    </div>
  `;
  
  // Refresh sidebar rendering highlights
  const chapters = document.querySelectorAll(`#sidebar-${lang}-chapters .chapter-btn`);
  chapters.forEach(btn => {
    if (btn.textContent === chap.title) {
      btn.classList.add('active');
    }
  });
}

function generateTutorialContent(lang, title) {
  let content = '';
  let exampleCode = '';
  let section = 'Basics';
  
  if (lang === 'html') {
    section = 'HTML Tutorial';
    if (title.includes('Basic')) {
      content = 'HTML documents must start with a document type declaration: &lt;!DOCTYPE html&gt;. The HTML document itself begins with &lt;html&gt; and ends with &lt;/html&gt;. The visible part of the HTML document is between &lt;body&gt; and &lt;/body&gt;.';
      exampleCode = `<!DOCTYPE html>
<html>
<body>
  <h1>My First Heading</h1>
  <p>My first paragraph.</p>
</body>
</html>`;
    } else if (title.includes('Elements')) {
      content = 'An HTML element is defined by a start tag, some content, and an end tag: &lt;tagname&gt; Content goes here... &lt;/tagname&gt;. HTML elements can be nested (elements can contain elements).';
      exampleCode = `<!DOCTYPE html>
<html>
<body>
  <h1>Nested Elements</h1>
  <p>This is a paragraph containing a <strong>bold</strong> word.</p>
</body>
</html>`;
    } else if (title.includes('Attributes')) {
      content = 'HTML attributes provide additional information about HTML elements. All HTML elements can have attributes. Attributes are always specified in the start tag, and usually come in name/value pairs like: name="value".';
      exampleCode = `<!DOCTYPE html>
<html>
<body>
  <h2>HTML Attributes</h2>
  <a href="https://www.w3schools.com" target="_blank">Visit W3Schools</a>
</body>
</html>`;
    } else {
      // General HTML fallback
      content = `This chapter explains how to use ${title} in HTML. Web browsers read HTML documents and display them correctly, using tags to structure the page layout.`;
      exampleCode = `<!DOCTYPE html>
<html>
<body>
  <h1>HTML ${title} Example</h1>
  <div style="background-color: var(--w3-green-glow); padding: 10px; border-radius: 4px;">
     <p>Welcome to the learning lab for ${title}!</p>
  </div>
</body>
</html>`;
    }
  } else if (lang === 'css') {
    section = 'CSS Tutorial';
    if (title.includes('Syntax')) {
      content = 'A CSS rule-set consists of a selector and a declaration block. The selector points to the HTML element you want to style. The declaration block contains one or more declarations separated by semicolons.';
      exampleCode = `<!DOCTYPE html>
<html>
<head>
  <style>
    p {
      color: #04AA6D;
      text-align: center;
    }
  </style>
</head>
<body>
  <p>Hello World!</p>
  <p>These paragraphs are styled using CSS syntax rules.</p>
</body>
</html>`;
    } else if (title.includes('Selectors')) {
      content = 'CSS selectors are used to "find" (or select) the HTML elements you want to style. Selectors can be divided into five categories: simple selectors (name, id, class), combinator selectors, pseudo-class selectors, etc.';
      exampleCode = `<!DOCTYPE html>
<html>
<head>
  <style>
    #para1 { text-align: center; color: red; }
    .center { text-align: center; color: blue; }
  </style>
</head>
<body>
  <p id="para1">Hello id selector!</p>
  <p class="center">Hello class selector!</p>
</body>
</html>`;
    } else {
      // CSS general fallback
      content = `This chapter explains how to configure and apply ${title} styles to HTML elements. Styling options include layouts, alignments, colors, margins, and padding.`;
      exampleCode = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; padding: 20px; }
    .w3-box {
      border: 2px solid var(--w3-green);
      background-color: var(--w3-light-gray);
      padding: 15px;
      border-radius: 4px;
    }
  </style>
</head>
<body>
  <div class="w3-box">
    <h2>CSS ${title} Sandbox</h2>
    <p>Style properties can be customized directly in the playground.</p>
  </div>
</body>
</html>`;
    }
  } else if (lang === 'javascript') {
    section = 'JS Tutorial';
    if (title.includes('Variables') || title.includes('Let') || title.includes('Const')) {
      content = 'JavaScript variables can be declared in 4 ways: automatically, using var, let, or const. The let keyword was introduced in ES6 and allows block scope variable definitions. const declares variables that cannot be reassigned.';
      exampleCode = `// JS Variables Example
let x = 5;
let y = 6;
const z = x + y;
console.log("Value of z is: " + z);`;
    } else {
      content = `This tutorial covers the fundamentals of ${title} in JavaScript. JavaScript is a scripting language used to control web page behavior dynamically on the client or server side.`;
      exampleCode = `// JavaScript ${title} Playground
function greetUser(name) {
  return "Welcome, " + name + "! Learning ${title}...";
}
console.log(greetUser("tamil"));`;
    }
  } else if (lang === 'python') {
    section = 'Python Tutorial';
    if (title.includes('Variables')) {
      content = 'Variables are containers for storing data values. Unlike other programming languages, Python has no command for declaring a variable. A variable is created the moment you first assign a value to it.';
      exampleCode = `# Python variables assignment
x = 5
y = "John"
print(type(x))
print(type(y))`;
    } else {
      content = `This tutorial outlines how to declare and use ${title} statements inside Python scripts. Python is a popular high-level programming language known for its clean syntax readability.`;
      exampleCode = `# Python ${title} script
def process_data(value):
    print("Executing Python ${title}...")
    return f"Result: {value}"

print(process_data("Tamil"))`;
    }
  } else if (lang === 'sql') {
    section = 'SQL Tutorial';
    content = `This chapter explains how to write SQL queries using ${title}. SQL (Structured Query Language) is a standard database programming language used to manage relational database data.`;
    exampleCode = `-- SQL ${title} Example
SELECT student_name, gpa 
FROM students 
WHERE major = 'CS' 
ORDER BY gpa DESC;`;
  } else if (lang === 'r') {
    section = 'R Tutorial';
    content = `This chapter details the statistical functions and vectors configuration of ${title} in R. R is optimized for data modeling, regression, and data mining computations.`;
    exampleCode = `# R ${title} calculation
values <- c(12, 15, 18, 20, 25)
mean_val <- mean(values)
print(paste("Mean value is:", mean_val))`;
  } else {
    // Other backend languages
    section = `${lang.toUpperCase()} Tutorial`;
    content = `This chapter describes how to construct and compile ${title} declarations in ${lang.toUpperCase()}. Review the syntax template inside the playground workspace.`;
    
    // Generate valid templates per language
    if (lang === 'java') {
      exampleCode = `public class Main {
    public static void main(String[] args) {
        System.out.println("Java ${title} running...");
    }
}`;
    } else if (lang === 'cpp') {
      exampleCode = `#include <iostream>
using namespace std;
int main() {
    cout << "C++ ${title} running..." << endl;
    return 0;
}`;
    } else if (lang === 'c') {
      exampleCode = `#include <stdio.h>
int main() {
    printf("C ${title} running...\\n");
    return 0;
}`;
    } else if (lang === 'csharp') {
      exampleCode = `using System;
class Program {
    static void Main() {
        Console.WriteLine("C# ${title} running...");
    }
}`;
    } else if (lang === 'typescript') {
      exampleCode = `const label: string = "TypeScript ${title}";
console.log(\`\${label} is active.\`);`;
    } else if (lang === 'matlab') {
      exampleCode = `% MATLAB ${title}
data = [1, 2, 3, 4, 5];
disp(sum(data));`;
    } else if (lang === 'kotlin') {
      exampleCode = `fun main() {
    println("Kotlin ${title} active!")
}`;
    } else if (lang === 'swift') {
      exampleCode = `print("Swift ${title} active!")`;
    } else if (lang === 'php') {
      exampleCode = `<?php
echo "PHP ${title} active!";
?>`;
    } else {
      exampleCode = `// Language: ${lang}\n// Category: ${title}\nconsole.log("Ready.");`;
    }
  }
  return {
    title: title,
    section: section,
    content: content,
    exampleCode: exampleCode
  };
}

function escapeHTML(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeTemplateLiteral(str) {
  return str.replace(/\\/g, '\\\\').replace(/\`/g, '\\\`').replace(/\$/g, '\\\$');
}

function tryItYourself(code, lang) {
  state.currentLanguage = lang;
  
  const langSelect = document.getElementById('editor-lang-select');
  if (langSelect) {
    langSelect.value = lang;
  }
  
  textareaVal(code);
  clearAnalysisViews();
  switchTab('workspace');
  
  // Update ribbon label
  const modeLabel = document.getElementById('w3-mode-label');
  if (modeLabel) {
    modeLabel.textContent = `${lang.toUpperCase()} Workspace`;
  }
  
  // Auto-switch preview or console mentor tabs
  if (lang === 'html' || lang === 'css' || lang === 'javascript') {
    const previewBtn = document.getElementById('tab-preview-btn');
    if (previewBtn) previewBtn.click();
  } else {
    const consoleBtn = document.getElementById('tab-console-btn');
    if (consoleBtn) consoleBtn.click();
  }
  
  runCode();
}

function updatePreviewTabVisibility() {
  const lang = state.currentLanguage;
  const previewBtn = document.getElementById('tab-preview-btn');
  if (!previewBtn) return;
  
  if (lang === 'html' || lang === 'css' || lang === 'javascript') {
    previewBtn.style.display = 'block';
  } else {
    previewBtn.style.display = 'none';
    if (previewBtn.classList.contains('active')) {
      const consoleBtn = document.getElementById('tab-console-btn');
      if (consoleBtn) consoleBtn.click();
    }
  }
}

function startPrepTrack(id) {
  const track = PREP_TRACKS.find(t => t.id === id);
  if (!track) return;

  state.activePrep = track;
  
  const modalHtml = `
    <p style="color: var(--text-secondary); line-height: 1.5; margin-bottom: 1.5rem;">
      Welcome to the <strong>${track.title}</strong> module. Interviewers look for clean code patterns that limit memory consumption and CPU cycles. We will walk you through diagnostic rules step-by-step.
    </p>
    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; background: var(--bg-tertiary); border: 1px solid var(--border-color); border-radius: 6px;">
        <span style="font-size:0.9rem; font-weight:600;">Module 1: Introduction to constraints</span>
        <span style="font-size:0.75rem; color:var(--accent-green); font-weight:600;">✓ Completed</span>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; background: var(--bg-tertiary); border: 1px solid var(--border-color); border-radius: 6px;">
        <span style="font-size:0.9rem; font-weight:600;">Module 2: Identifying nested redundancies</span>
        <span style="font-size:0.75rem; color:var(--accent-cyan); font-weight:600;">● In Progress</span>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; background: var(--bg-tertiary); border: 1px solid var(--border-color); border-radius: 6px; opacity: 0.6;">
        <span style="font-size:0.9rem; font-weight:600;">Module 3: Code Refactoring exercise</span>
        <span style="font-size:0.75rem; color:var(--text-muted); font-weight:600;">🔒 Locked</span>
      </div>
    </div>
  `;

  const footerHtml = `
    <button class="editor-btn" onclick="closeModal()">Close</button>
    <button class="editor-btn primary" onclick="closeModal(); runPrepRefactor('${track.id}')">Start Practice</button>
  `;

  openModal(track.title, modalHtml, footerHtml);
}

function runPrepRefactor(id) {
  // Simulate loading a specific prep challenge template to code editor
  if (id === 'prep1') {
    // Sliding Window
    state.currentLanguage = 'javascript';
    document.getElementById('editor-lang-select').value = 'javascript';
    textareaVal(`// Sliding Window Practice: Find max sum subarray of size K
function maxSubarraySum(arr, k) {
  let maxSum = 0;
  // Bug: nested loop implementation O(N * K) - Optimize this using Sliding Window
  for (let i = 0; i <= arr.length - k; i++) {
    let currentSum = 0;
    for (let j = 0; j < k; j++) {
      currentSum += arr[i + j];
    }
    if (currentSum > maxSum) {
      maxSum = currentSum;
    }
  }
  return maxSum;
}`);
    showToast('Loaded sliding window practice template', 'info');
    switchTab('workspace');
  } else if (id === 'prep2') {
    // Hash Map optimization
    state.currentLanguage = 'python';
    document.getElementById('editor-lang-select').value = 'python';
    textareaVal(`# Hash Map Practice: Find first unique character index
def first_unique_char(s):
    # Optimize this O(N^2) search using a character count hash map
    for i in range(len(s)):
        unique = True
        for j in range(len(s)):
            if i != j and s[i] == s[j]:
                unique = False
                break
        if unique:
            return i
    return -1`);
    showToast('Loaded hash map practice template', 'info');
    switchTab('workspace');
  } else {
    showToast('No practice files available for this module yet. Try Sliding Window!', 'warning');
  }
}

// Analytics and Mistakes Logger
function logMistake(category, description, lang) {
  const newLog = {
    id: 'm_' + Date.now(),
    category: category,
    description: description,
    language: lang,
    timestamp: new Date().toLocaleTimeString()
  };

  state.mistakesLog.unshift(newLog);
  if (state.mistakesLog.length > 20) {
    state.mistakesLog.pop(); // keep last 20
  }
  
  // Adjust skill values downwards slightly on errors to show active tracking
  if (category === 'syntax') state.skills.syntax = Math.max(20, state.skills.syntax - 2);
  if (category === 'logic') state.skills.logic = Math.max(20, state.skills.logic - 3);
  if (category === 'performance') state.skills.complexity = Math.max(20, state.skills.complexity - 4);
  
  saveState();
}

function updateDashboardStats() {
  document.getElementById('stat-analyzed').textContent = state.analyzedCount;
  document.getElementById('stat-diagnosed').textContent = state.diagnosedCount;
  document.getElementById('stat-ratio').textContent = `${state.successRatio}%`;
  
  // Populate dashboard mistakes list
  const container = document.getElementById('dash-mistakes-list');
  if (state.mistakesLog.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); margin-top: 2rem;">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom: 0.5rem; opacity: 0.5;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        <p>No recent diagnostic records found. Go to Workspace to analyze code!</p>
      </div>`;
    return;
  }

  let html = '';
  state.mistakesLog.slice(0, 3).forEach(log => {
    html += `
      <div class="log-item">
        <div class="log-left">
          <div class="log-category-dot ${log.category}"></div>
          <div class="log-details">
            <h4>${log.description}</h4>
            <p>${log.timestamp} | Type: ${log.category.toUpperCase()}</p>
          </div>
        </div>
        <div class="log-meta">
          <span class="log-lang-badge">${log.language.toUpperCase()}</span>
        </div>
      </div>
    `;
  });
  container.innerHTML = html;
}

function updateAnalyticsView() {
  document.getElementById('analytics-success-rate').textContent = `${state.successRatio}%`;
  
  // Populate Full Archive
  const container = document.getElementById('analytics-logs-archive');
  if (state.mistakesLog.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
        <p>Your log archive is currently empty. Run compiler tests to populate metrics.</p>
      </div>`;
  } else {
    let html = '';
    state.mistakesLog.forEach(log => {
      html += `
        <div class="log-item" style="margin-bottom: 0.5rem;">
          <div class="log-left">
            <div class="log-category-dot ${log.category}"></div>
            <div class="log-details">
              <h4>${log.description}</h4>
              <p>${log.timestamp} | Code Health impact detected</p>
            </div>
          </div>
          <div class="log-meta">
            <span class="log-lang-badge">${log.language.toUpperCase()}</span>
          </div>
        </div>
      `;
    });
    container.innerHTML = html;
  }

  // Update Skill bars
  updateSkillBar('syntax', state.skills.syntax);
  updateSkillBar('logic', state.skills.logic);
  updateSkillBar('complexity', state.skills.complexity);
  updateSkillBar('optimization', state.skills.optimization);
  updateSkillBar('speed', state.skills.speed);

  // Dynamic Mentor recommendation based on weakest skill
  const skills = [
    { name: 'Syntax accuracy', val: state.skills.syntax, advice: 'Practice java/python compiler checks to reduce syntax errors.' },
    { name: 'Logic diagnostic rules', val: state.skills.logic, advice: 'Look for index off-by-one errors and review code boundaries.' },
    { name: 'Complexity Control (Big O)', val: state.skills.complexity, advice: 'Check out the "Sliding Window" and "Hash Map" prep modules to optimize nested loops.' },
    { name: 'Optimization speed', val: state.skills.speed, advice: 'Try timed debugging sessions. Double check loop variables to avoid terminal lockups.' }
  ];

  skills.sort((a, b) => a.val - b.val);
  document.getElementById('mentor-recommendation-box').innerHTML = `
    Based on your profile, your weakest area is <strong>${skills[0].name} (${skills[0].val}%)</strong>. <br><br>
    <em>Recommendation:</em> ${skills[0].advice}
  `;
}

function updateSkillBar(skillKey, val) {
  document.getElementById(`skill-val-${skillKey}`).textContent = `${val}%`;
  document.getElementById(`skill-bar-${skillKey}`).style.width = `${val}%`;
}

// Modal Utilities
function openModal(title, bodyHtml, footerHtml = '') {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  
  const footer = document.getElementById('modal-footer');
  if (footerHtml) {
    footer.style.display = 'flex';
    footer.innerHTML = footerHtml;
  } else {
    footer.style.display = 'none';
  }

  document.getElementById('modal-overlay').classList.add('active');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
}

// Toast Notifications
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = 'ℹ️';
  if (type === 'success') icon = '✅';
  if (type === 'error') icon = '❌';
  if (type === 'warning') icon = '⚠️';

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-message">${message}</span>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease forwards';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

// Simulated Code Runner Terminal compiler
function runCode() {
  const code = document.getElementById('code-textarea').value;
  const lang = state.currentLanguage;
  const terminalBody = document.getElementById('terminal-stdout');
  
  if (!code.trim()) {
    showToast('Code is empty!', 'warning');
    return;
  }

  // Switch mentor tab to 'preview' or 'console'
  if (lang === 'html' || lang === 'css' || lang === 'javascript') {
    const previewTabBtn = document.getElementById('tab-preview-btn');
    if (previewTabBtn) {
      previewTabBtn.click();
    }
  } else {
    const consoleTabBtn = document.getElementById('tab-console-btn');
    if (consoleTabBtn) {
      consoleTabBtn.click();
    }
  }

  const terminalTitle = document.querySelector('.terminal-title');
  if (terminalTitle) {
    if (lang === 'r') {
      terminalTitle.textContent = 'R Console (RStudio Mode)';
    } else {
      terminalTitle.textContent = 'bash - compiler simulation';
    }
  }

  // Show running states in terminal
  terminalBody.innerHTML = `
    <div class="terminal-line system">[COMPILING] Starting code execution...</div>
    <div class="terminal-line system">[RUNNING] Running runtime for ${lang.toUpperCase()}...</div>
  `;

  showToast('Running code...', 'info');

  // Trigger IFrame rendering if web technology
  const iframe = document.getElementById('live-preview-iframe');
  if (iframe && (lang === 'html' || lang === 'css' || lang === 'javascript')) {
    let htmlContent = '';
    if (lang === 'html') {
      htmlContent = code;
    } else if (lang === 'css') {
      htmlContent = `<!DOCTYPE html><html><head><style>${code}</style></head><body><h1>CSS Style Sheet Live Preview</h1><div class="card"><h3>Custom Card Element</h3><p>This is a custom card element for testing selector styles.</p></div></body></html>`;
    } else if (lang === 'javascript') {
      htmlContent = `<!DOCTYPE html><html><body><h1>JavaScript Live Preview</h1><div id="demo"></div><script>${code}<\/script></body></html>`;
    }
    iframe.srcdoc = htmlContent;
  }

  // Execute JavaScript or Python on local Node server backend
  if (lang === 'javascript' || lang === 'python') {
    fetch('/api/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, language: lang })
    })
    .then(res => res.json())
    .then(data => {
      if (data.fallbackToSimulation) {
        console.warn(`${lang} backend compiler not found. Falling back to frontend simulation.`);
        runSimulatedCode(code, lang, terminalBody);
        return;
      }
      let outputHtml = '';
      if (data.stderr) {
        // Clean paths from error tracebacks
        const cleanErr = data.stderr.replace(/C:[\\/][^:]+:/g, '').replace(/run_\d+\.(js|py)/g, 'main.$1');
        outputHtml = `
          <div class="terminal-line system">[COMPILING] Finished with errors.</div>
          <div class="terminal-line error">${cleanErr.replace(/\n/g, '<br>')}</div>
          <div class="terminal-line error">[STATUS] Process finished with exit code 1 (failed)</div>
          <div class="terminal-line prompt"><span class="cursor">_</span></div>
        `;
        terminalBody.innerHTML = outputHtml;
        showToast('Execution failed!', 'error');

        // Trigger diagnostic panel updates
        const diag = runDiagnostics(code, lang);
        applyDiagnosticToUI(diag);
      } else {
        outputHtml = `
          <div class="terminal-line success">[COMPILING] Execution successful!</div>
          <div class="terminal-line stdout">${(data.stdout || 'Process finished with no output.').replace(/\n/g, '<br>')}</div>
          <div class="terminal-line success">[STATUS] Process finished with exit code 0 (success)</div>
          <div class="terminal-line prompt"><span class="cursor">_</span></div>
        `;
        terminalBody.innerHTML = outputHtml;
        showToast('Code executed successfully!', 'success');

        const diag = runDiagnostics(code, lang);
        // Override diagnostic panel errors if it executed successfully
        if (diag.hasError) {
          diag.hasError = false;
          diag.message = 'Code executed successfully!';
        }
        applyDiagnosticToUI(diag);
      }
    })
    .catch(err => {
      console.error('Execution API error, falling back to simulation:', err);
      runSimulatedCode(code, lang, terminalBody);
    });
  } else {
    // Run simulation for other languages
    setTimeout(() => {
      runSimulatedCode(code, lang, terminalBody);
    }, 1000);
  }
}

function runSimulatedCode(code, lang, terminalBody) {
  const diag = runDiagnostics(code, lang);
  let outputHtml = '';

  if (diag.hasError) {
    let traceback = '';
    if (diag.category === 'syntax') {
      if (lang === 'python') {
        traceback = `  File "main.py", line ${diag.lineNum}
    ${code.split('\n')[diag.lineNum - 1] ? code.split('\n')[diag.lineNum - 1].trim() : ''}
SyntaxError: invalid syntax (missing expected colon ':')`;
      } else if (lang === 'csharp') {
        traceback = `Program.cs(${diag.lineNum},30): error CS1002: ; expected`;
      } else if (lang === 'php') {
        traceback = `Parse error: syntax error, unexpected '=', expecting variable (T_VARIABLE) in index.php on line ${diag.lineNum}`;
      } else {
        traceback = `SyntaxError: Unexpected token on line ${diag.lineNum}: ${diag.message}`;
      }
    } else if (diag.category === 'logic') {
      if (lang === 'java' || lang === 'javascript') {
        traceback = `Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index ${diag.lineNum} out of bounds for length
    at Main.printArray(Main.java:${diag.lineNum})
    at Main.main(Main.java:8)`;
      } else if (lang === 'cpp') {
        traceback = `[WARNING] Infinite loop detected! Process memory overflow...
[PROCESS KILLED] Execution timed out after 5.0 seconds.`;
      } else if (lang === 'c') {
        traceback = `Segmentation fault (core dumped)
Invalid memory access sizing at line ${diag.lineNum} (Sizeof Decay error).`;
      } else if (lang === 'matlab') {
        traceback = `Index exceeds number of array elements (0).
Error in signal_scan (line ${diag.lineNum})
first_sig = signals(0);`;
      } else if (lang === 'kotlin') {
        traceback = `NullPointerException: Attempt to invoke virtual method 'int java.lang.String.length()' on a null object reference
    at MainKt.printNameLength(Main.kt:${diag.lineNum})`;
      } else if (lang === 'swift') {
        traceback = `Fatal error: Unexpectedly found nil while unwrapping an Optional value
    File iOSApp.swift, Line ${diag.lineNum}`;
      } else if (lang === 'r') {
        traceback = `R version 4.3.1 (2023-06-16) -- "Beagle Scouts"\nCopyright (C) 2023 The R Foundation for Statistical Computing\nPlatform: x86_64-w64-mingw32/x64 (64-bit)\n\nType 'demo()' for some demos, 'help()' for on-line help.\n\n> vec1 <- c(1, 2, 3)\n> vec2 <- c(10, 20)\n> vec1 + vec2\n[1] 11 22 13\nWarning message:\nIn vec1 + vec2 :\n  longer object length is not a multiple of shorter object length`;
      } else {
        traceback = `RuntimeError: Logic check failed on line ${diag.lineNum}: ${diag.message}`;
      }
    } else if (diag.category === 'performance') {
      traceback = `[WARNING] CPU execution cycles exceeded. Nested loops running at O(N^2) complexity.
Execution took 3824ms (threshold: 50ms). Consider optimizing!`;
    } else {
      traceback = `RuntimeError: Execution failed.`;
    }

    outputHtml = `
      <div class="terminal-line system">[COMPILING] Finished with compilation errors.</div>
      <div class="terminal-line error">${traceback.replace(/\n/g, '<br>')}</div>
      <div class="terminal-line error">[STATUS] Process finished with exit code 1 (failed)</div>
      <div class="terminal-line prompt"><span class="cursor">_</span></div>
    `;
  } else {
    let stdout = '';
    if (lang === 'sql') {
      stdout = executeSimulatedSQL(code);
    } else {
      stdout = parseAndExecuteCode(code, lang);
    }

    outputHtml = `
      <div class="terminal-line system">[RUNNING] Running executable...</div>
      <div class="terminal-line success">[COMPILING] Compilation successful!</div>
      <div class="terminal-line stdout">${stdout.replace(/\n/g, '<br>')}</div>
      <div class="terminal-line success">[STATUS] Process finished with exit code 0 (success)</div>
      <div class="terminal-line prompt"><span class="cursor">_</span></div>
    `;
  }

  terminalBody.innerHTML = outputHtml;
  showToast('Execution finished!', diag.hasError ? 'error' : 'success');
}

// ==========================================
// W3Schools AI Drawer & Navigation Helpers
// ==========================================
function toggleAIDrawer() {
  const drawer = document.getElementById('w3-ai-drawer');
  if (drawer) {
    drawer.classList.toggle('expanded');
  }
}

function openAIDrawer() {
  const drawer = document.getElementById('w3-ai-drawer');
  if (drawer && !drawer.classList.contains('expanded')) {
    drawer.classList.add('expanded');
  }
}

function closeAIDrawer() {
  const drawer = document.getElementById('w3-ai-drawer');
  if (drawer && drawer.classList.contains('expanded')) {
    drawer.classList.remove('expanded');
  }
}

function updateAIDrawerStatus(hasError, message) {
  const badge = document.getElementById('w3-drawer-badge');
  if (badge) {
    if (hasError) {
      badge.textContent = message || '1 Bug Detected';
      badge.className = 'drawer-status-badge critical';
    } else {
      badge.textContent = 'No Bugs Detected';
      badge.className = 'drawer-status-badge healthy';
    }
  }
}

function navigateChapter(direction) {
  const lang = state.activeTutorialLang;
  const chapters = TUTORIALS[lang];
  if (!chapters) return;
  
  const currentIndex = chapters.findIndex(c => c.id === state.activeTutorialChapter);
  if (currentIndex === -1) return;
  
  let newIndex = currentIndex + direction;
  if (newIndex >= 0 && newIndex < chapters.length) {
    loadTutorialChapter(lang, chapters[newIndex].id);
  } else {
    showToast('End of section', 'info');
  }
}

// Make helper functions available globally
// Local Database State for SQL Workspace
let sqlDatabase = {
  students: [
    { id: 1, name: 'Tamil', gpa: 9.2, major: 'CS' },
    { id: 2, name: 'Priya', gpa: 8.9, major: 'ECE' },
    { id: 3, name: 'Sanjay', gpa: 8.7, major: 'CS' },
    { id: 4, name: 'Deepak', gpa: 7.8, major: 'MECH' },
    { id: 5, name: 'Anjali', gpa: 9.5, major: 'IT' }
  ]
};

function executeSimulatedSQL(query) {
  query = query.trim().replace(/\s+/g, ' ').replace(/;$/, '');
  const lowerQuery = query.toLowerCase();
  
  // Format results as ASCII table helper
  function formatAsciiTable(rows) {
    if (rows.length === 0) return 'Empty set (0 rows returned)';
    const keys = Object.keys(rows[0]);
    
    // Calculate max widths
    let widths = {};
    keys.forEach(k => {
      widths[k] = k.length;
    });
    rows.forEach(r => {
      keys.forEach(k => {
        const valStr = String(r[k]);
        if (valStr.length > widths[k]) {
          widths[k] = valStr.length;
        }
      });
    });

    // Build separators and rows
    let border = '+';
    keys.forEach(k => {
      border += '-'.repeat(widths[k] + 2) + '+';
    });

    let header = '|';
    keys.forEach(k => {
      header += ' ' + k.toUpperCase().padEnd(widths[k]) + ' |';
    });

    let outputLines = [border, header, border];
    rows.forEach(r => {
      let rowStr = '|';
      keys.forEach(k => {
        const valStr = String(r[k]);
        rowStr += ' ' + valStr.padEnd(widths[k]) + ' |';
      });
      outputLines.push(rowStr);
    });
    outputLines.push(border);
    outputLines.push(`(${rows.length} rows returned)`);

    return outputLines.join('\n');
  }

  // 1. SELECT query
  if (lowerQuery.startsWith('select')) {
    const selectMatch = query.match(/^SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+(\w+)(?:\s+(ASC|DESC))?)?$/i);
    if (!selectMatch) {
      return 'SQL Error: Syntax error near SELECT. Please use: SELECT [columns] FROM [table] [WHERE condition] [ORDER BY column].';
    }

    const columnsStr = selectMatch[1].trim();
    const tableName = selectMatch[2].trim().toLowerCase();
    const whereCond = selectMatch[3] ? selectMatch[3].trim() : null;
    const orderByCol = selectMatch[4] ? selectMatch[4].trim() : null;
    const orderDir = selectMatch[5] ? selectMatch[5].trim().toUpperCase() : 'ASC';

    if (!sqlDatabase[tableName]) {
      return `SQL Error: Table '${tableName}' does not exist. Available tables: students.`;
    }

    let sourceRows = JSON.parse(JSON.stringify(sqlDatabase[tableName]));

    // Apply WHERE filter
    if (whereCond) {
      const condMatch = whereCond.match(/^(\w+)\s*([>=<!]+)\s*(.+)$/);
      if (condMatch) {
        const col = condMatch[1].trim();
        const op = condMatch[2].trim();
        let val = condMatch[3].trim().replace(/^['"]|['"]$/g, '');

        if (!isNaN(val)) val = Number(val);

        sourceRows = sourceRows.filter(r => {
          const rVal = r[col];
          if (op === '=') return rVal == val;
          if (op === '>') return rVal > val;
          if (op === '<') return rVal < val;
          if (op === '>=') return rVal >= val;
          if (op === '<=') return rVal <= val;
          if (op === '!=') return rVal != val;
          return true;
        });
      }
    }

    // Apply ORDER BY
    if (orderByCol) {
      sourceRows.sort((a, b) => {
        let valA = a[orderByCol];
        let valB = b[orderByCol];
        if (typeof valA === 'string') {
          return orderDir === 'DESC' ? valB.localeCompare(valA) : valA.localeCompare(valB);
        } else {
          return orderDir === 'DESC' ? valB - valA : valA - valB;
        }
      });
    }

    // Apply Columns selection
    let projectedRows = [];
    if (columnsStr === '*') {
      projectedRows = sourceRows;
    } else {
      const cols = columnsStr.split(',').map(c => c.trim());
      sourceRows.forEach(r => {
        let proj = {};
        cols.forEach(c => {
          if (r[c] !== undefined) proj[c] = r[c];
        });
        if (Object.keys(proj).length > 0) {
          projectedRows.push(proj);
        }
      });
    }

    return formatAsciiTable(projectedRows);
  }

  // 2. INSERT query
  if (lowerQuery.startsWith('insert')) {
    const insertMatch = query.match(/^INSERT\s+INTO\s+(\w+)\s*\((.+?)\)\s*VALUES\s*\((.+?)\)$/i);
    if (!insertMatch) {
      return "SQL Error: Syntax error near INSERT. Use format: INSERT INTO [table] (col1, col2) VALUES (val1, val2)";
    }

    const tableName = insertMatch[1].trim().toLowerCase();
    const cols = insertMatch[2].split(',').map(c => c.trim());
    const vals = insertMatch[3].split(',').map(v => v.trim().replace(/^['"]|['"]$/g, ''));

    if (!sqlDatabase[tableName]) {
      return `SQL Error: Table '${tableName}' does not exist.`;
    }

    if (cols.length !== vals.length) {
      return "SQL Error: Column count does not match values count.";
    }

    let newRow = {};
    newRow.id = sqlDatabase[tableName].length + 1;

    cols.forEach((col, idx) => {
      let val = vals[idx];
      if (!isNaN(val)) val = Number(val);
      newRow[col] = val;
    });

    sqlDatabase[tableName].push(newRow);
    return `Query OK, 1 row affected (id: ${newRow.id})`;
  }

  // 3. UPDATE query
  if (lowerQuery.startsWith('update')) {
    const updateMatch = query.match(/^UPDATE\s+(\w+)\s+SET\s+(.+?)\s+WHERE\s+(.+?)$/i);
    if (!updateMatch) {
      return "SQL Error: Syntax error near UPDATE. Use format: UPDATE [table] SET col = val WHERE condition";
    }

    const tableName = updateMatch[1].trim().toLowerCase();
    const setClause = updateMatch[2].trim();
    const whereCond = updateMatch[3].trim();

    if (!sqlDatabase[tableName]) {
      return `SQL Error: Table '${tableName}' does not exist.`;
    }

    const setMatch = setClause.match(/^(\w+)\s*=\s*(.+)$/);
    const condMatch = whereCond.match(/^(\w+)\s*(=)\s*(.+)$/);

    if (!setMatch || !condMatch) {
      return "SQL Error: Invalid SET or WHERE condition format.";
    }

    const setCol = setMatch[1].trim();
    let setVal = setMatch[2].trim().replace(/^['"]|['"]$/g, '');
    if (!isNaN(setVal)) setVal = Number(setVal);

    const condCol = condMatch[1].trim();
    const condVal = condMatch[3].trim().replace(/^['"]|['"]$/g, '');

    let affected = 0;
    sqlDatabase[tableName].forEach(r => {
      if (r[condCol] == condVal) {
        r[setCol] = setVal;
        affected++;
      }
    });

    return `Query OK, ${affected} rows affected`;
  }

  // 4. DELETE query
  if (lowerQuery.startsWith('delete')) {
    const deleteMatch = query.match(/^DELETE\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+?))?$/i);
    if (!deleteMatch) {
      return "SQL Error: Syntax error near DELETE. Use format: DELETE FROM [table] WHERE condition";
    }

    const tableName = deleteMatch[1].trim().toLowerCase();
    const whereCond = deleteMatch[2] ? deleteMatch[2].trim() : null;

    if (!sqlDatabase[tableName]) {
      return `SQL Error: Table '${tableName}' does not exist.`;
    }

    const initialLen = sqlDatabase[tableName].length;

    if (whereCond) {
      const condMatch = whereCond.match(/^(\w+)\s*(=)\s*(.+)$/);
      if (!condMatch) return "SQL Error: Invalid WHERE condition in DELETE.";

      const condCol = condMatch[1].trim();
      const condVal = condMatch[3].trim().replace(/^['"]|['"]$/g, '');

      sqlDatabase[tableName] = sqlDatabase[tableName].filter(r => r[condCol] != condVal);
    } else {
      sqlDatabase[tableName] = [];
    }

    const affected = initialLen - sqlDatabase[tableName].length;
    return `Query OK, ${affected} rows affected`;
  }

  return `SQL query executed successfully (command: ${query.split(' ')[0].toUpperCase()})`;
}

function parseAndExecuteCode(code, lang) {
  const lines = code.split('\n');
  let output = [];
  let variables = {};
  
  function resolveValue(str) {
    str = str.trim();
    if ((str.startsWith('"') && str.endsWith('"')) || (str.startsWith("'") && str.endsWith("'")) || (str.startsWith("`") && str.endsWith("`"))) {
      return str.slice(1, -1);
    }
    if (!isNaN(str) && str !== '') {
      return Number(str);
    }
    if (variables[str] !== undefined) {
      return variables[str];
    }
    try {
      let evalStr = str;
      for (const [key, value] of Object.entries(variables)) {
        const regex = new RegExp('\\b' + key + '\\b', 'g');
        evalStr = evalStr.replace(regex, typeof value === 'string' ? `"${value}"` : value);
      }
      if (/^[a-zA-Z0-9\s\+\-\*\/\(\)\'\"]+$/.test(evalStr)) {
        return eval(evalStr);
      }
    } catch (e) {}
    return str;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('//') || line.startsWith('#') || line.startsWith('--') || line.startsWith('%')) {
      continue;
    }

    const assignMatch = line.match(/^(?:let|var|const|val|var\s+)?\$?([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+?);?$/);
    if (assignMatch) {
      const varName = assignMatch[1];
      const expression = assignMatch[2];
      variables[varName] = resolveValue(expression);
      continue;
    }

    let printed = null;

    if (lang === 'javascript' || lang === 'typescript') {
      const match = line.match(/console\.log\((.+?)\);?$/);
      if (match) printed = match[1];
    }
    else if (lang === 'python') {
      const match = line.match(/^print\((.+?)\);?$/);
      if (match) printed = match[1];
    }
    else if (lang === 'java') {
      const match = line.match(/System\.out\.print(?:ln)?\((.+?)\);?$/);
      if (match) printed = match[1];
    }
    else if (lang === 'c') {
      const match = line.match(/printf\((.+?)\);?$/);
      if (match) {
        const argsStr = match[1];
        const args = argsStr.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
        let formatStr = resolveValue(args[0]);
        if (args.length > 1) {
          for (let a = 1; a < args.length; a++) {
            const val = resolveValue(args[a]);
            formatStr = formatStr.replace(/%[difs]/, val);
          }
        }
        output.push(formatStr);
        continue;
      }
    }
    else if (lang === 'cpp') {
      if (line.startsWith('cout')) {
        const streamParts = line.split('<<').slice(1);
        let outStr = '';
        streamParts.forEach(part => {
          const trimmedPart = part.replace(';', '').trim();
          if (trimmedPart === 'endl') {
            outStr += '\n';
          } else {
            outStr += resolveValue(trimmedPart);
          }
        });
        output.push(outStr);
        continue;
      }
    }
    else if (lang === 'csharp') {
      const match = line.match(/Console\.WriteLine\((.+?)\);?$/);
      if (match) printed = match[1];
    }
    else if (lang === 'php') {
      const matchEcho = line.match(/^(?:echo|print)\s+(.+?);?$/);
      if (matchEcho) {
        const parts = matchEcho[1].split('.');
        let outStr = '';
        parts.forEach(p => {
          outStr += resolveValue(p);
        });
        output.push(outStr);
        continue;
      }
    }
    else if (lang === 'kotlin') {
      const match = line.match(/^println\((.+?)\);?$/);
      if (match) printed = match[1];
    }
    else if (lang === 'swift') {
      const match = line.match(/^print\((.+?)\);?$/);
      if (match) printed = match[1];
    }
    else if (lang === 'r') {
      const match = line.match(/^(?:print|cat)\((.+?)\);?$/);
      if (match) printed = match[1];
    }
    else if (lang === 'matlab') {
      const match = line.match(/^disp\((.+?)\);?$/);
      if (match) printed = match[1];
    }
    else if (lang === 'bash') {
      const match = line.match(/^echo\s+(.+?)$/);
      if (match) printed = match[1];
    }

    if (printed !== null) {
      output.push(resolveValue(printed));
    }
  }

  if (output.length === 0) {
    return `Success: ${lang.toUpperCase()} code compiled and executed with exit code 0.`;
  }
  return output.join('\n');
}

window.toggleAIDrawer = toggleAIDrawer;
window.navigateChapter = navigateChapter;
window.selectTutorialLanguage = selectTutorialLanguage;
