const { useState, useEffect, useRef, useCallback } = React;

const defaultSettings = {
  useLocalModel: true,
  cloudApiUrl: 'https://text.pollinations.ai/openai',
  cloudApiKey: '',
  cloudModel: 'openai',
  localUrl: 'http://localhost:11434',
  localModel: 'llama2',
  darkMode: false,
  fontSize: 14
};

const App = () => {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('pdfbrain_settings');
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });
  const [showSettings, setShowSettings] = useState(false);
  const [tempSettings, setTempSettings] = useState(settings);
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfText, setPdfText] = useState('');
  const [pdfInfo, setPdfInfo] = useState(null);
  const [processingStatus, setProcessingStatus] = useState('idle');
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [mobileDocCollapsed, setMobileDocCollapsed] = useState(false);
  
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('pdfbrain_settings', JSON.stringify(settings));
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const extractTextFromPDF = async (file) => {
    setProcessingStatus('reading');
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages;
      let fullText = '';
      
      setProcessingStatus('extracting');
      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += `\n--- Page ${i} ---\n${pageText}`;
      }
      
      setPdfInfo({
        name: file.name,
        pages: numPages,
        size: (file.size / 1024).toFixed(1) + ' KB'
      });
      setPdfText(fullText);
      setProcessingStatus('ready');
      setMobileDocCollapsed(true);
    } catch (error) {
      console.error('PDF extraction error:', error);
      setProcessingStatus('error');
      setPdfInfo({ error: 'Could not read this PDF. It may be corrupted or password-protected.' });
    }
  };

  const handleFileDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files[0] || e.target?.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      extractTextFromPDF(file);
    }
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const clearDocument = () => {
    setPdfFile(null);
    setPdfText('');
    setPdfInfo(null);
    setProcessingStatus('idle');
    setMessages([]);
    setMobileDocCollapsed(false);
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || processingStatus !== 'ready') return;
    
    const userMessage = { role: 'user', content: inputValue, timestamp: Date.now() };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      const systemPrompt = `You are a helpful assistant analyzing a PDF document. Answer questions based on the following document content. Be concise but thorough. If the answer isn't in the document, say so.

Document content:
${pdfText.substring(0, 15000)}`;

      const conversationHistory = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content
      }));

      let response;
      
      if (settings.useLocalModel) {
        response = await fetch(`${settings.localUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: settings.localModel,
            messages: [
              { role: 'system', content: systemPrompt },
              ...conversationHistory,
              { role: 'user', content: inputValue }
            ],
            stream: false
          })
        });
        const data = await response.json();
        const assistantMessage = {
          role: 'assistant',
          content: data.message?.content || 'Sorry, I couldn\'t process that request.',
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        const headers = { 'Content-Type': 'application/json' };
        if (settings.cloudApiKey) {
          headers['Authorization'] = `Bearer ${settings.cloudApiKey}`;
        }
        
        response = await fetch(settings.cloudApiUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: settings.cloudModel,
            messages: [
              { role: 'system', content: systemPrompt },
              ...conversationHistory,
              { role: 'user', content: inputValue }
            ]
          })
        });
        const data = await response.json();
        const assistantMessage = {
          role: 'assistant',
          content: data.choices?.[0]?.message?.content || 'Sorry, I couldn\'t process that request.',
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error('API Error:', error);
      const errorMessage = {
        role: 'assistant',
        content: `Oops! Couldn't connect to ${settings.useLocalModel ? 'your local model' : 'the cloud API'}. ${settings.useLocalModel ? 'Is Ollama running?' : 'Check your API settings.'}`,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
    
    setIsTyping(false);
  };

  const testConnection = async () => {
    setConnectionStatus('testing');
    try {
      if (settings.useLocalModel || tempSettings.useLocalModel) {
        const url = tempSettings.localUrl || settings.localUrl;
        const response = await fetch(`${url}/api/tags`);
        if (response.ok) {
          setConnectionStatus('success');
        } else {
          setConnectionStatus('error');
        }
      } else {
        setConnectionStatus('success');
      }
    } catch (error) {
      setConnectionStatus('error');
    }
    setTimeout(() => setConnectionStatus(null), 3000);
  };

  const saveSettings = () => {
    setSettings(tempSettings);
    setShowSettings(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const exportChat = () => {
    const chatText = messages.map(m => 
      `[${new Date(m.timestamp).toLocaleTimeString()}] ${m.role.toUpperCase()}: ${m.content}`
    ).join('\n\n');
    const blob = new Blob([chatText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pdfbrain-chat-${Date.now()}.txt`;
    a.click();
  };

  const quickPrompts = [
    'Summarize this document',
    'What are the key points?',
    'Explain the main argument'
  ];

  const isDark = settings.darkMode;

  return React.createElement('div', {
    className: `min-h-screen transition-colors duration-300 ${isDark ? 'bg-slate-900' : 'bg-amber-50'}`
  },
    // Header
    React.createElement('header', {
      className: `sticky top-0 z-40 backdrop-blur-xl border-b ${isDark ? 'bg-slate-900/80 border-slate-700' : 'bg-amber-50/80 border-amber-200'}`
    },
      React.createElement('div', {
        className: 'max-w-7xl mx-auto px-4 py-3 flex items-center justify-between'
      },
        React.createElement('h1', {
          className: 'text-2xl font-bold font-mono tracking-tight bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 bg-clip-text text-transparent'
        }, 'PDF Brain 🧠'),
        React.createElement('button', {
          onClick: () => { setTempSettings(settings); setShowSettings(true); },
          className: `p-2 rounded-lg transition-all hover:scale-110 ${isDark ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-amber-200 text-amber-700'}`
        }, '⚙️')
      )
    ),

    // Main Content
    React.createElement('main', {
      className: 'max-w-7xl mx-auto p-4'
    },
      React.createElement('div', {
        className: 'flex flex-col lg:flex-row gap-4 h-[calc(100vh-120px)]'
      },
        // Left Panel - Document Zone
        React.createElement('div', {
          className: `${mobileDocCollapsed && pdfInfo ? 'h-auto' : 'h-64 lg:h-full'} lg:w-2/5 flex-shrink-0 transition-all duration-300`
        },
          React.createElement('div', {
            className: `h-full rounded-2xl border-2 ${isDark ? 'bg-slate-800/50 border-slate-600' : 'bg-white border-amber-300'} overflow-hidden`
          },
            !pdfFile ? (
              React.createElement('div', {
                className: `h-full flex flex-col items-center justify-center p-8 cursor-pointer transition-all ${isDragging ? 'scale-[1.02] border-rose-500' : ''} ${isDark ? 'hover:bg-slate-700/50' : 'hover:bg-amber-100/50'}`,
                onClick: () => fileInputRef.current?.click(),
                onDrop: handleFileDrop,
                onDragOver: handleDragOver,
                onDragLeave: handleDragLeave
              },
                React.createElement('div', {
                  className: `text-6xl mb-4 ${isDragging ? 'animate-bounce' : 'animate-pulse'}`
                }, '📄'),
                React.createElement('p', {
                  className: `text-center font-mono ${isDark ? 'text-slate-300' : 'text-amber-800'}`
                }, 'Drop your PDF here'),
                React.createElement('p', {
                  className: `text-sm mt-2 ${isDark ? 'text-slate-500' : 'text-amber-600'}`
                }, 'or click to browse'),
                React.createElement('input', {
                  ref: fileInputRef,
                  type: 'file',
                  accept: 'application/pdf',
                  onChange: handleFileDrop,
                  className: 'hidden'
                })
              )
            ) : (
              React.createElement('div', {
                className: 'h-full flex flex-col'
              },
                React.createElement('div', {
                  className: `p-4 border-b ${isDark ? 'border-slate-600' : 'border-amber-200'} flex items-center justify-between cursor-pointer lg:cursor-default`,
                  onClick: () => window.innerWidth < 1024 && setMobileDocCollapsed(!mobileDocCollapsed)
                },
                  React.createElement('div', {
                    className: 'flex items-center gap-3'
                  },
                    React.createElement('span', { className: 'text-2xl' }, '📑'),
                    React.createElement('div', null,
                      React.createElement('p', {
                        className: `font-mono font-semibold truncate max-w-[200px] ${isDark ? 'text-white' : 'text-slate-800'}`
                      }, pdfInfo?.name || 'Document'),
                      pdfInfo?.pages && React.createElement('div', {
                        className: 'flex gap-2 text-xs mt-1'
                      },
                        React.createElement('span', {
                          className: `px-2 py-0.5 rounded-full ${isDark ? 'bg-rose-900/50 text-rose-300' : 'bg-rose-100 text-rose-700'}`
                        }, `${pdfInfo.pages} pages`),
                        React.createElement('span', {
                          className: `px-2 py-0.5 rounded-full ${isDark ? 'bg-amber-900/50 text-amber-300' : 'bg-amber-100 text-amber-700'}`
                        }, pdfInfo.size)
                      )
                    )
                  ),
                  React.createElement('div', { className: 'flex items-center gap-2' },
                    React.createElement('span', {
                      className: 'lg:hidden text-lg'
                    }, mobileDocCollapsed ? '▼' : '▲'),
                    React.createElement('button', {
                      onClick: (e) => { e.stopPropagation(); clearDocument(); },
                      className: `p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-red-900/50 text-red-400' : 'hover:bg-red-100 text-red-600'}`
                    }, '🗑️')
                  )
                ),
                !mobileDocCollapsed && React.createElement('div', {
                  className: `flex-1 flex items-center justify-center p-6 ${processingStatus === 'ready' ? '' : 'animate-pulse'}`
                },
                  processingStatus === 'reading' && React.createElement('div', {
                    className: `text-center ${isDark ? 'text-slate-300' : 'text-amber-700'}`
                  },
                    React.createElement('div', { className: 'text-4xl mb-3 animate-spin' }, '📖'),
                    React.createElement('p', { className: 'font-mono' }, 'Reading your document...')
                  ),
                  processingStatus === 'extracting' && React.createElement('div', {
                    className: `text-center ${isDark ? 'text-slate-300' : 'text-amber-700'}`
                  },
                    React.createElement('div', { className: 'text-4xl mb-3' }, '🧽'),
                    React.createElement('p', { className: 'font-mono' }, 'Absorbing knowledge...')
                  ),
                  processingStatus === 'ready' && React.createElement('div', {
                    className: `text-center ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`
                  },
                    React.createElement('div', { className: 'text-4xl mb-3' }, '✨'),
                    React.createElement('p', { className: 'font-mono font-semibold' }, 'Ready to chat!')
                  ),
                  processingStatus === 'error' && React.createElement('div', {
                    className: 'text-center text-red-500'
                  },
                    React.createElement('div', { className: 'text-4xl mb-3' }, '❌'),
                    React.createElement('p', { className: 'font-mono text-sm' }, pdfInfo?.error)
                  )
                )
              )
            )
          )
        ),

        // Right Panel - Chat Interface
        React.createElement('div', {
          className: 'flex-1 flex flex-col min-h-0'
        },
          React.createElement('div', {
            className: `flex-1 rounded-2xl border-2 ${isDark ? 'bg-slate-800/50 border-slate-600' : 'bg-white border-amber-300'} flex flex-col overflow-hidden`
          },
            // Chat Messages
            React.createElement('div', {
              className: 'flex-1 overflow-y-auto p-4 space-y-4',
              style: { fontSize: `${settings.fontSize}px` }
            },
              messages.length === 0 && React.createElement('div', {
                className: `text-center py-12 ${isDark ? 'text-slate-400' : 'text-amber-600'}`
              },
                React.createElement('div', { className: 'text-5xl mb-4' }, '👋'),
                React.createElement('p', { className: 'font-mono' }, 
                  processingStatus === 'ready' 
                    ? 'Your document is ready! Ask me anything about it.'
                    : 'Upload a PDF and I\'ll help you understand it.'
                ),
                processingStatus === 'ready' && React.createElement('div', {
                  className: 'flex flex-wrap gap-2 justify-center mt-6'
                },
                  quickPrompts.map((prompt, i) => 
                    React.createElement('button', {
                      key: i,
                      onClick: () => setInputValue(prompt),
                      className: `px-3 py-1.5 rounded-full text-sm font-mono transition-all hover:scale-105 ${isDark ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`
                    }, prompt)
                  )
                )
              ),
              messages.map((msg, i) => 
                React.createElement('div', {
                  key: i,
                  className: `flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`
                },
                  React.createElement('div', {
                    className: `max-w-[85%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-br from-rose-500 to-orange-500 text-white rounded-br-sm'
                        : isDark 
                          ? 'bg-slate-700 text-slate-200 rounded-bl-sm'
                          : 'bg-amber-100 text-slate-800 rounded-bl-sm'
                    }`
                  },
                    React.createElement('p', { className: 'whitespace-pre-wrap font-serif' }, msg.content),
                    React.createElement('div', {
                      className: `flex items-center gap-2 mt-2 text-xs ${msg.role === 'user' ? 'text-white/70 justify-end' : isDark ? 'text-slate-500' : 'text-amber-600'}`
                    },
                      React.createElement('span', null, new Date(msg.timestamp).toLocaleTimeString()),
                      msg.role === 'assistant' && React.createElement('button', {
                        onClick: () => copyToClipboard(msg.content),
                        className: 'hover:opacity-70'
                      }, '📋')
                    )
                  )
                )
              ),
              isTyping && React.createElement('div', {
                className: 'flex justify-start'
              },
                React.createElement('div', {
                  className: `rounded-2xl px-4 py-3 rounded-bl-sm ${isDark ? 'bg-slate-700' : 'bg-amber-100'}`
                },
                  React.createElement('div', { className: 'flex gap-1' },
                    [0, 1, 2].map(i => 
                      React.createElement('div', {
                        key: i,
                        className: `w-2 h-2 rounded-full ${isDark ? 'bg-slate-500' : 'bg-amber-400'} animate-bounce`,
                        style: { animationDelay: `${i * 0.15}s` }
                      })
                    )
                  )
                )
              ),
              React.createElement('div', { ref: chatEndRef })
            ),

            // Input Area
            React.createElement('div', {
              className: `p-4 border-t ${isDark ? 'border-slate-600' : 'border-amber-200'}`
            },
              React.createElement('div', {
                className: 'flex gap-2'
              },
                React.createElement('textarea', {
                  value: inputValue,
                  onChange: (e) => setInputValue(e.target.value),
                  onKeyDown: (e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage()),
                  placeholder: processingStatus === 'ready' ? 'Ask about your document...' : 'Upload a PDF first...',
                  disabled: processingStatus !== 'ready',
                  rows: 1,
                  className: `flex-1 px-4 py-3 rounded-xl resize-none font-mono transition-all ${
                    isDark 
                      ? 'bg-slate-700 text-white placeholder-slate-500 border-slate-600 focus:border-rose-500' 
                      : 'bg-amber-50 text-slate-800 placeholder-amber-400 border-amber-300 focus:border-rose-500'
                  } border-2 focus:outline-none disabled:opacity-50`
                }),
                React.createElement('button', {
                  onClick: sendMessage,
                  disabled: processingStatus !== 'ready' || !inputValue.trim(),
                  className: 'px-4 py-3 rounded-xl font-mono font-semibold bg-gradient-to-r from-rose-500 to-orange-500 text-white transition-all hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none'
                }, '➤')
              ),
              messages.length > 0 && React.createElement('div', {
                className: 'flex gap-2 mt-2 justify-end'
              },
                React.createElement('button', {
                  onClick: () => setMessages([]),
                  className: `text-xs px-3 py-1 rounded-lg font-mono ${isDark ? 'text-slate-400 hover:bg-slate-700' : 'text-amber-600 hover:bg-amber-100'}`
                }, 'Clear Chat'),
                React.createElement('button', {
                  onClick: exportChat,
                  className: `text-xs px-3 py-1 rounded-lg font-mono ${isDark ? 'text-slate-400 hover:bg-slate-700' : 'text-amber-600 hover:bg-amber-100'}`
                }, 'Export')
              )
            )
          )
        )
      )
    ),

    // Settings Modal
    showSettings && React.createElement('div', {
      className: 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm',
      onClick: (e) => e.target === e.currentTarget && setShowSettings(false)
    },
      React.createElement('div', {
        className: `w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl p-6 ${isDark ? 'bg-slate-800' : 'bg-white'} shadow-2xl`
      },
        React.createElement('h2', {
          className: `text-xl font-mono font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-800'}`
        }, 'Settings'),

        // API Configuration
        React.createElement('div', { className: 'mb-6' },
          React.createElement('h3', {
            className: `text-sm font-mono font-semibold mb-3 ${isDark ? 'text-slate-300' : 'text-slate-600'}`
          }, 'API Configuration'),
          React.createElement('div', {
            className: 'flex items-center gap-3 mb-4'
          },
            React.createElement('button', {
              onClick: () => setTempSettings(s => ({ ...s, useLocalModel: true })),
              className: `flex-1 py-2 px-4 rounded-lg font-mono text-sm transition-all ${
                tempSettings.useLocalModel
                  ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white'
                  : isDark ? 'bg-slate-700 text-slate-300' : 'bg-amber-100 text-amber-700'
              }`
            }, 'Local Model'),
            React.createElement('button', {
              onClick: () => setTempSettings(s => ({ ...s, useLocalModel: false })),
              className: `flex-1 py-2 px-4 rounded-lg font-mono text-sm transition-all ${
                !tempSettings.useLocalModel
                  ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white'
                  : isDark ? 'bg-slate-700 text-slate-300' : 'bg-amber-100 text-amber-700'
              }`
            }, 'Cloud API')
          ),

          tempSettings.useLocalModel ? (
            React.createElement('div', { className: 'space-y-3' },
              React.createElement('input', {
                type: 'text',
                value: tempSettings.localUrl,
                onChange: (e) => setTempSettings(s => ({ ...s, localUrl: e.target.value })),
                placeholder: 'http://localhost:11434',
                className: `w-full px-4 py-2 rounded-lg font-mono text-sm ${isDark ? 'bg-slate-700 text-white border-slate-600' : 'bg-amber-50 border-amber-300'} border-2 focus:outline-none focus:border-rose-500`
              }),
              React.createElement('select', {
                value: tempSettings.localModel,
                onChange: (e) => setTempSettings(s => ({ ...s, localModel: e.target.value })),
                className: `w-full px-4 py-2 rounded-lg font-mono text-sm ${isDark ? 'bg-slate-700 text-white border-slate-600' : 'bg-amber-50 border-amber-300'} border-2 focus:outline-none focus:border-rose-500`
              },
                ['llama2', 'llama3', 'mistral', 'gemma', 'phi', 'codellama', 'deepseek-coder'].map(m =>
                  React.createElement('option', { key: m, value: m }, m)
                )
              ),
              React.createElement('button', {
                onClick: testConnection,
                className: `w-full py-2 rounded-lg font-mono text-sm ${isDark ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`
              }, 
                connectionStatus === 'testing' ? 'Testing...' :
                connectionStatus === 'success' ? '✓ Connected!' :
                connectionStatus === 'error' ? '✗ Failed' : 'Test Connection'
              )
            )
          ) : (
            React.createElement('div', { className: 'space-y-3' },
              React.createElement('input', {
                type: 'text',
                value: tempSettings.cloudApiUrl,
                onChange: (e) => setTempSettings(s => ({ ...s, cloudApiUrl: e.target.value })),
                placeholder: 'API Endpoint URL',
                className: `w-full px-4 py-2 rounded-lg font-mono text-sm ${isDark ? 'bg-slate-700 text-white border-slate-600' : 'bg-amber-50 border-amber-300'} border-2 focus:outline-none focus:border-rose-500`
              }),
              React.createElement('input', {
                type: 'password',
                value: tempSettings.cloudApiKey,
                onChange: (e) => setTempSettings(s => ({ ...s, cloudApiKey: e.target.value })),
                placeholder: 'API Key (optional for Pollinations)',
                className: `w-full px-4 py-2 rounded-lg font-mono text-sm ${isDark ? 'bg-slate-700 text-white border-slate-600' : 'bg-amber-50 border-amber-300'} border-2 focus:outline-none focus:border-rose-500`
              }),
              React.createElement('select', {
                value: tempSettings.cloudModel,
                onChange: (e) => setTempSettings(s => ({ ...s, cloudModel: e.target.value })),
                className: `w-full px-4 py-2 rounded-lg font-mono text-sm ${isDark ? 'bg-slate-700 text-white border-slate-600' : 'bg-amber-50 border-amber-300'} border-2 focus:outline-none focus:border-rose-500`
              },
                ['openai', 'openai-fast', 'gemini', 'mistral', 'qwen-coder'].map(m =>
                  React.createElement('option', { key: m, value: m }, m)
                )
              )
            )
          )
        ),

        // Appearance
        React.createElement('div', { className: 'mb-6' },
          React.createElement('h3', {
            className: `text-sm font-mono font-semibold mb-3 ${isDark ? 'text-slate-300' : 'text-slate-600'}`
          }, 'Appearance'),
          React.createElement('div', { className: 'space-y-4' },
            React.createElement('label', {
              className: 'flex items-center justify-between'
            },
              React.createElement('span', {
                className: `font-mono text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`
              }, 'Dark Mode'),
              React.createElement('button', {
                onClick: () => setTempSettings(s => ({ ...s, darkMode: !s.darkMode })),
                className: `w-12 h-6 rounded-full transition-colors ${tempSettings.darkMode ? 'bg-rose-500' : isDark ? 'bg-slate-600' : 'bg-amber-300'}`
              },
                React.createElement('div', {
                  className: `w-5 h-5 rounded-full bg-white shadow transform transition-transform ${tempSettings.darkMode ? 'translate-x-6' : 'translate-x-0.5'}`
                })
              )
            ),
            React.createElement('div', null,
              React.createElement('label', {
                className: `font-mono text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`
              }, `Font Size: ${tempSettings.fontSize}px`),
              React.createElement('input', {
                type: 'range',
                min: 12,
                max: 20,
                value: tempSettings.fontSize,
                onChange: (e) => setTempSettings(s => ({ ...s, fontSize: parseInt(e.target.value) })),
                className: 'w-full mt-2'
              })
            )
          )
        ),

        // Footer Buttons
        React.createElement('div', {
          className: 'flex gap-3'
        },
          React.createElement('button', {
            onClick: () => setShowSettings(false),
            className: `flex-1 py-2 rounded-lg font-mono text-sm ${isDark ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`
          }, 'Cancel'),
          React.createElement('button', {
            onClick: saveSettings,
            className: 'flex-1 py-2 rounded-lg font-mono text-sm bg-gradient-to-r from-rose-500 to-orange-500 text-white hover:shadow-lg'
          }, 'Save Settings')
        )
      )
    )
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App));