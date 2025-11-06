import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import Editor from '@monaco-editor/react';
import mermaid from 'mermaid';
import { FiRefreshCw, FiCode, FiBook, FiEdit3 } from 'react-icons/fi';
import { parseCodeToFlowchart } from '../services/api';
import { codeTemplates } from '../data/codeTemplates';
import { getAlgorithmById, getAllAlgorithms } from '../data/algorithms';
import './Visualizer.css';

const LANGUAGES = [
  { id: 'python', name: 'Python', extension: 'py' },
  { id: 'java', name: 'Java', extension: 'java' },
  { id: 'cpp', name: 'C++', extension: 'cpp' },
  { id: 'c', name: 'C', extension: 'c' }
];

const MODES = {
  ALGORITHM: 'algorithm',
  CUSTOM: 'custom'
};

export default function Visualizer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const algoId = searchParams.get('algo');
  
  // Mode: 'algorithm' for predefined algorithms, 'custom' for user code
  const [mode, setMode] = useState(algoId ? MODES.ALGORITHM : MODES.CUSTOM);
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [code, setCode] = useState(codeTemplates.python);
  const [mermaidCode, setMermaidCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [mermaidKey, setMermaidKey] = useState(0);
  const [algorithm, setAlgorithm] = useState(null);
  const [codeModified, setCodeModified] = useState(false);
  const [originalMermaidCode, setOriginalMermaidCode] = useState('');
  
  const mermaidRef = useRef(null);
  const editorRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // Initialize Mermaid
  useEffect(() => {
    mermaid.initialize({ 
      startOnLoad: true,
      theme: 'dark',
      themeVariables: {
        primaryColor: '#4f46e5',
        primaryTextColor: '#fff',
        primaryBorderColor: '#6366f1',
        lineColor: '#818cf8',
        secondaryColor: '#1e1b4b',
        tertiaryColor: '#312e81'
      }
    });
  }, []);

  // Load algorithm when algoId changes or mode is algorithm
  useEffect(() => {
    if (mode === MODES.ALGORITHM) {
      if (algoId) {
        const algo = getAlgorithmById(algoId);
        if (algo) {
          setAlgorithm(algo);
          setCode(algo.pythonCode || '');
          setMermaidCode(algo.mermaidFlowchart || '');
          setOriginalMermaidCode(algo.mermaidFlowchart || '');
          setSelectedLanguage('python');
          setCodeModified(false);
          setError(null);
          setMermaidKey(prev => prev + 1);
        } else {
          // Algorithm not found, switch to custom mode
          setMode(MODES.CUSTOM);
          setAlgorithm(null);
        }
      } else {
        // No algoId but in algorithm mode, load first algorithm
        const allAlgos = getAllAlgorithms();
        if (allAlgos.length > 0) {
          const firstAlgo = allAlgos[0];
          setAlgorithm(firstAlgo);
          setCode(firstAlgo.pythonCode || '');
          setMermaidCode(firstAlgo.mermaidFlowchart || '');
          setOriginalMermaidCode(firstAlgo.mermaidFlowchart || '');
          setSelectedLanguage('python');
          setCodeModified(false);
          setSearchParams({ algo: firstAlgo.id });
          setMermaidKey(prev => prev + 1);
        }
      }
    }
  }, [algoId, mode, setSearchParams]);

  // Generate flowchart from code
  const generateFlowchart = useCallback(async (codeToParse, language, forceMode = null) => {
    const currentMode = forceMode || mode;
    // Only auto-generate for custom mode, but allow manual generation in algorithm mode
    if (currentMode !== MODES.CUSTOM && !forceMode) return;
    
    if (!codeToParse || !codeToParse.trim()) {
      setMermaidCode('');
      setError(null);
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await parseCodeToFlowchart(codeToParse, language);
      if (response.success && response.mermaid) {
        setMermaidCode(response.mermaid);
        setMermaidKey(prev => prev + 1);
      } else {
        throw new Error('Failed to generate flowchart');
      }
    } catch (err) {
      console.error('Error generating flowchart:', err);
      setError(err.message || 'Failed to generate flowchart. Please check your code syntax.');
      setMermaidCode('');
    } finally {
      setIsGenerating(false);
    }
  }, [mode]);

  // Debounced code change handler (only for custom mode)
  useEffect(() => {
    if (mode !== MODES.CUSTOM) return;
    
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      generateFlowchart(code, selectedLanguage);
    }, 1000); // 1 second debounce

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [code, selectedLanguage, generateFlowchart, mode]);

  // Handle mode change
  const handleModeChange = (newMode) => {
    setMode(newMode);
    setError(null);
    if (newMode === MODES.CUSTOM) {
      setAlgorithm(null);
      setCode(codeTemplates[selectedLanguage] || '');
      setSearchParams({});
    } else {
      // Switch to algorithm mode
      const allAlgos = getAllAlgorithms();
      if (allAlgos.length > 0) {
        const firstAlgo = allAlgos[0];
        setAlgorithm(firstAlgo);
        setCode(firstAlgo.pythonCode || '');
        setMermaidCode(firstAlgo.mermaidFlowchart || '');
        setSelectedLanguage('python');
        setSearchParams({ algo: firstAlgo.id });
        setMermaidKey(prev => prev + 1);
      }
    }
  };

  // Handle language change (only for custom mode)
  const handleLanguageChange = (languageId) => {
    if (mode === MODES.CUSTOM) {
      setSelectedLanguage(languageId);
      setCode(codeTemplates[languageId] || '');
      setError(null);
    }
  };

  // Handle code change
  const handleCodeChange = (value) => {
    const newCode = value || '';
    setCode(newCode);
    // In algorithm mode, mark as modified if code differs from original
    if (mode === MODES.ALGORITHM && algorithm) {
      const isModified = newCode !== (algorithm.pythonCode || '');
      setCodeModified(isModified);
      // If code is reverted to original, restore original flowchart
      if (!isModified) {
        setMermaidCode(originalMermaidCode);
        setMermaidKey(prev => prev + 1);
      }
    }
  };

  // Manual refresh
  const handleRefresh = () => {
    if (mode === MODES.CUSTOM) {
      generateFlowchart(code, selectedLanguage);
    } else if (mode === MODES.ALGORITHM) {
      // Generate flowchart from modified code in algorithm mode
      generateFlowchart(code, 'python', MODES.ALGORITHM);
    }
  };

  // Render Mermaid diagram
  useEffect(() => {
    if (mermaidCode && mermaidRef.current) {
      const renderMermaid = async () => {
        try {
          mermaidRef.current.innerHTML = '';
          const id = `mermaid-${mermaidKey}`;
          const { svg } = await mermaid.render(id, mermaidCode);
          mermaidRef.current.innerHTML = svg;
          
          const svgElement = mermaidRef.current.querySelector('svg');
          if (svgElement) {
            svgElement.style.width = '100%';
            svgElement.style.height = 'auto';
            svgElement.style.maxHeight = '100%';
          }
        } catch (error) {
          console.error('Mermaid rendering error:', error);
          setError('Failed to render flowchart diagram');
        }
      };
      renderMermaid();
    } else if (!mermaidCode && mermaidRef.current) {
      mermaidRef.current.innerHTML = '';
    }
  }, [mermaidCode, mermaidKey]);

  // Get Monaco editor language
  const getMonacoLanguage = (lang) => {
    const langMap = {
      'python': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c'
    };
    return langMap[lang] || 'python';
  };

  const isCustomMode = mode === MODES.CUSTOM;
  const isAlgorithmMode = mode === MODES.ALGORITHM;

  return (
    <div className="visualizer-container">
      {/* Control Panel */}
      <div className="visualizer-controls">
        <div className="controls-left">
          <h2 className="visualizer-title">
            {isAlgorithmMode && algorithm ? algorithm.name : 'Code Visualizer'}
          </h2>
          <span className="algorithm-category">
            {isAlgorithmMode && algorithm 
              ? algorithm.category 
              : isCustomMode 
                ? 'Custom Code' 
                : 'Multi-Language Support'}
          </span>
        </div>
        
        <div className="controls-center">
          {/* Mode Toggle */}
          <div className="mode-selector">
            <button
              className={`mode-btn ${isAlgorithmMode ? 'active' : ''}`}
              onClick={() => handleModeChange(MODES.ALGORITHM)}
              title="Algorithm Library"
            >
              <FiBook />
              Algorithm Library
            </button>
            <button
              className={`mode-btn ${isCustomMode ? 'active' : ''}`}
              onClick={() => handleModeChange(MODES.CUSTOM)}
              title="Custom Code"
            >
              <FiEdit3 />
              Custom Code
            </button>
          </div>

          {/* Language Selection Buttons (only in custom mode) */}
          {isCustomMode && (
            <div className="language-selector">
              {LANGUAGES.map(lang => (
                <button
                  key={lang.id}
                  className={`language-btn ${selectedLanguage === lang.id ? 'active' : ''}`}
                  onClick={() => handleLanguageChange(lang.id)}
                  title={lang.name}
                >
                  {lang.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="controls-right">
          {(isCustomMode || (isAlgorithmMode && codeModified)) && (
            <button 
              className="control-btn" 
              onClick={handleRefresh}
              disabled={isGenerating}
              title="Generate Flowchart"
            >
              <FiRefreshCw className={isGenerating ? 'spinning' : ''} />
              {isGenerating ? 'Generating...' : codeModified ? 'Generate Flowchart' : 'Refresh'}
            </button>
          )}
          {isAlgorithmMode && algorithm && (
            <div className="algorithm-info">
              <span className="complexity-badge">
                Time: {algorithm.complexity?.time || 'N/A'}
              </span>
              <span className="complexity-badge">
                Space: {algorithm.complexity?.space || 'N/A'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Split Screen Layout - Code Left, Flowchart Right */}
      <PanelGroup direction="horizontal" className="split-panel-group">
        {/* Left Panel - Code Editor */}
        <Panel defaultSize={50} minSize={30} className="code-panel">
          <div className="code-container">
            <div className="editor-header">
              <div className="editor-header-left">
                <FiCode />
                <span>
                  {isAlgorithmMode && algorithm 
                    ? `${algorithm.name} (Python)`
                    : `Code Editor (${LANGUAGES.find(l => l.id === selectedLanguage)?.name})`}
                </span>
              </div>
              {error && (
                <div className="error-badge">
                  {error}
                </div>
              )}
            </div>
            <div className="editor-wrapper">
              <Editor
                height="100%"
                language={isAlgorithmMode ? 'python' : getMonacoLanguage(selectedLanguage)}
                value={code}
                theme="vs-dark"
                onChange={handleCodeChange}
                options={{
                  readOnly: false, // Allow editing in both modes
                  minimap: { enabled: true },
                  fontSize: 14,
                  lineNumbers: 'on',
                  folding: true,
                  scrollBeyondLastLine: false,
                  renderLineHighlight: 'all',
                  highlightActiveIndentGuide: true,
                  wordWrap: 'on',
                  automaticLayout: true,
                  tabSize: 4,
                  insertSpaces: true,
                }}
                onMount={(editor) => {
                  editorRef.current = editor;
                }}
              />
            </div>
            {isAlgorithmMode && algorithm && (
              <>
                {algorithm.description && (
                  <div className="algorithm-description">
                    <p>{algorithm.description}</p>
                  </div>
                )}
                {codeModified && (
                  <div className="code-modified-notice">
                    <p>⚠️ Code has been modified. Click "Generate Flowchart" to see the updated flowchart.</p>
                  </div>
                )}
              </>
            )}
          </div>
        </Panel>

        <PanelResizeHandle className="resize-handle" />

        {/* Right Panel - Flowchart */}
        <Panel defaultSize={50} minSize={30} className="flowchart-panel">
          <div className="flowchart-wrapper">
            <div className="flowchart-header">
              <h3>Flowchart</h3>
              {isGenerating && (
                <div className="generating-indicator">
                  <FiRefreshCw className="spinning" />
                  Generating...
                </div>
              )}
            </div>
            <div 
              ref={mermaidRef} 
              className="mermaid-container"
              key={mermaidKey}
            />
            {!mermaidCode && !isGenerating && !error && isCustomMode && (
              <div className="flowchart-placeholder">
                <FiCode size={48} />
                <p>Start typing code to generate a flowchart</p>
                <p className="placeholder-hint">The flowchart will update automatically as you type</p>
              </div>
            )}
            {error && !mermaidCode && isCustomMode && (
              <div className="flowchart-error">
                <p>⚠️ {error}</p>
                <p className="error-hint">Please check your code syntax and try again</p>
              </div>
            )}
          </div>
        </Panel>
      </PanelGroup>
    </div>
  );
}
