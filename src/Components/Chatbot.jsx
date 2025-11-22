import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import './Chatbot.css';

export default function Chatbot({ currentCode, currentAlgorithm }) {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { type: 'bot', text: "Hi! I'm your code assistant. I can explain the current program, help with syntax, and answer questions. How can I help you?" }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = () => {
    const msg = inputValue.trim();
    if (!msg) return;

    // Add user message
    setMessages(prev => [...prev, { type: 'user', text: msg }]);
    setInputValue('');

    // Generate bot reply
    setTimeout(() => {
      let reply = "I'm not sure how to answer that yet!";
      const lowerMsg = msg.toLowerCase();
      
      // Greetings
      if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
        reply = 'Hello! 👋 How can I help you today?';
      } 
      // Pricing
      else if (lowerMsg.includes('price') || lowerMsg.includes('pricing') || lowerMsg.includes('cost')) {
        reply = 'Our pricing starts at ₹499/month. Check out our Pricing page for more details!';
      } 
      // Contact
      else if (lowerMsg.includes('contact') || lowerMsg.includes('email') || lowerMsg.includes('support')) {
        reply = 'You can reach us at contact@example.com or visit our website for more information.';
      } 
      // Python questions
      else if (lowerMsg.includes('what is python') || lowerMsg.includes('python is')) {
        reply = 'Python is a high-level, interpreted programming language known for its simplicity and readability. It uses indentation for code blocks and has a large standard library. Python is great for web development, data science, AI, and automation.';
      } else if (lowerMsg.includes('python syntax') || lowerMsg.includes('python code') || lowerMsg.includes('python example')) {
        reply = 'Python Syntax Basics:\n\n• Variables: x = 10\n• Functions: def my_func():\n• If statements: if condition:\n• Loops: for i in range(10): or while condition:\n• Lists: my_list = [1, 2, 3]\n• Print: print("Hello")\n• Comments: # This is a comment\n\nPython uses indentation (spaces/tabs) instead of braces!';
      }
      // Java questions
      else if (lowerMsg.includes('what is java') || lowerMsg.includes('java is')) {
        reply = 'Java is an object-oriented, class-based programming language. It\'s platform-independent (write once, run anywhere) and widely used for enterprise applications, Android development, and web applications. Java code is compiled to bytecode that runs on the Java Virtual Machine (JVM).';
      } else if (lowerMsg.includes('java syntax') || lowerMsg.includes('java code') || lowerMsg.includes('java example')) {
        reply = 'Java Syntax Basics:\n\n• Class: public class MyClass { }\n• Main method: public static void main(String[] args) { }\n• Variables: int x = 10;\n• Methods: public void myMethod() { }\n• If statements: if (condition) { }\n• Loops: for (int i = 0; i < 10; i++) { }\n• Print: System.out.println("Hello");\n• Comments: // Single line or /* Multi-line */\n\nJava uses semicolons and curly braces!';
      }
      // C++ questions
      else if (lowerMsg.includes('what is c++') || lowerMsg.includes('c++ is') || lowerMsg.includes('cpp is')) {
        reply = 'C++ is a general-purpose programming language that extends C with object-oriented features. It\'s known for performance and is used in system programming, game development, and applications requiring high performance. C++ supports both procedural and object-oriented programming paradigms.';
      } else if (lowerMsg.includes('c++ syntax') || lowerMsg.includes('cpp syntax') || lowerMsg.includes('c++ code') || lowerMsg.includes('cpp code') || lowerMsg.includes('c++ example')) {
        reply = 'C++ Syntax Basics:\n\n• Include: #include <iostream>\n• Main function: int main() { }\n• Variables: int x = 10;\n• Classes: class MyClass { };\n• If statements: if (condition) { }\n• Loops: for (int i = 0; i < 10; i++) { }\n• Print: std::cout << "Hello";\n• Comments: // Single line or /* Multi-line */\n• Namespace: using namespace std;\n\nC++ uses semicolons, curly braces, and requires compilation!';
      }
      // C questions
      else if ((lowerMsg.includes('what is c') && !lowerMsg.includes('c++')) || (lowerMsg.includes(' c ') && !lowerMsg.includes('c++'))) {
        reply = 'C is a procedural programming language developed in the 1970s. It\'s a low-level language that provides direct access to memory and hardware. C is widely used for system programming, embedded systems, and operating systems. It\'s the foundation for many other languages like C++, Java, and Python.';
      } else if ((lowerMsg.includes('c syntax') && !lowerMsg.includes('c++')) || (lowerMsg.includes('c code') && !lowerMsg.includes('c++')) || (lowerMsg.includes('c example') && !lowerMsg.includes('c++'))) {
        reply = 'C Syntax Basics:\n\n• Include: #include <stdio.h>\n• Main function: int main() { }\n• Variables: int x = 10;\n• Functions: int myFunction() { }\n• If statements: if (condition) { }\n• Loops: for (int i = 0; i < 10; i++) { }\n• Print: printf("Hello");\n• Comments: // Single line or /* Multi-line */\n• Return: return 0;\n\nC uses semicolons, curly braces, and requires compilation!';
      }
      // Explain current program
      else if (lowerMsg.includes('explain') || lowerMsg.includes('what does') || lowerMsg.includes('how does') || 
               lowerMsg.includes('explain this') || lowerMsg.includes('explain code') || lowerMsg.includes('explain program')) {
        if (currentCode && currentCode.trim()) {
          reply = explainCode(currentCode, currentAlgorithm);
        } else if (location.pathname === '/visualizer') {
          reply = 'I can explain the code once you write some code in the editor. Please write or select a program first!';
        } else {
          reply = 'I can explain code when you\'re on the Visualizer page. Go to the Visualizer and write or select a program!';
        }
      }
      // Algorithm/Visualization
      else if (lowerMsg.includes('algorithm') || lowerMsg.includes('visualize') || lowerMsg.includes('flowchart')) {
        reply = 'You can visualize algorithms by going to the Visualizer page. We support Python, Java, C++, and C code!';
      } 
      // Help
      else if (lowerMsg.includes('help') || lowerMsg.includes('how')) {
        reply = 'I can help you with:\n• Information about Python, Java, C++, and C\n• Syntax examples for all languages\n• Pricing and features\n• Algorithm visualization\n\nWhat would you like to know?';
      } 
      // Features
      else if (lowerMsg.includes('feature') || lowerMsg.includes('what can')) {
        reply = 'Our platform lets you visualize code as flowcharts, learn algorithms step-by-step, and understand code execution. Try the Visualizer!';
      } 
      // Languages supported
      else if (lowerMsg.includes('language') || lowerMsg.includes('support')) {
        reply = 'We support Python, Java, C++, and C programming languages for code visualization. Ask me about any of these languages!';
      } 
      // Thanks
      else if (lowerMsg.includes('thank')) {
        reply = "You're welcome! Feel free to ask if you need anything else. 😊";
      }

      setMessages(prev => [...prev, { type: 'bot', text: reply }]);
    }, 500);
  };

  const explainCode = (code, algorithm) => {
    if (!code || !code.trim()) {
      return 'Please provide some code to explain!';
    }

    let explanation = '';
    const codeLower = code.toLowerCase();
    const lines = code.split('\n').filter(l => l.trim());

    // Check algorithm type
    if (algorithm && algorithm.name) {
      explanation += `**${algorithm.name}**\n\n`;
      if (algorithm.description) {
        explanation += `${algorithm.description}\n\n`;
      }
      if (algorithm.complexity) {
        explanation += `**Complexity:**\n`;
        if (algorithm.complexity.time) explanation += `• Time: ${algorithm.complexity.time}\n`;
        if (algorithm.complexity.space) explanation += `• Space: ${algorithm.complexity.space}\n`;
        explanation += '\n';
      }
    }

    // Detect code type and explain
    if (codeLower.includes('bubble') || codeLower.includes('bubble_sort')) {
      explanation += `**How Bubble Sort Works:**\n\n`;
      explanation += `1. **Outer Loop**: Iterates through the array (n-1) times\n`;
      explanation += `2. **Inner Loop**: Compares adjacent elements in each pass\n`;
      explanation += `3. **Swap**: If elements are in wrong order, swap them\n`;
      explanation += `4. **Optimization**: If no swaps occur, array is sorted (early exit)\n`;
      explanation += `5. **Result**: Largest elements "bubble" to the end after each pass\n\n`;
      explanation += `**Key Points:**\n`;
      explanation += `• Time Complexity: O(n²) in worst case\n`;
      explanation += `• Space Complexity: O(1) - in-place sorting\n`;
      explanation += `• Stable: Yes (maintains relative order of equal elements)`;
    } else if (codeLower.includes('quick') || codeLower.includes('quick_sort')) {
      explanation += `**How Quick Sort Works:**\n\n`;
      explanation += `1. **Pivot**: Choose a pivot element (usually last element)\n`;
      explanation += `2. **Partition**: Rearrange array so elements < pivot are on left, > pivot on right\n`;
      explanation += `3. **Recursion**: Recursively sort left and right subarrays\n`;
      explanation += `4. **Base Case**: Arrays of size 0 or 1 are already sorted\n\n`;
      explanation += `**Key Points:**\n`;
      explanation += `• Time Complexity: O(n log n) average, O(n²) worst case\n`;
      explanation += `• Space Complexity: O(log n) due to recursion stack\n`;
      explanation += `• Divide and Conquer algorithm`;
    } else if (codeLower.includes('merge') || codeLower.includes('merge_sort')) {
      explanation += `**How Merge Sort Works:**\n\n`;
      explanation += `1. **Divide**: Split array into two halves\n`;
      explanation += `2. **Conquer**: Recursively sort both halves\n`;
      explanation += `3. **Merge**: Combine sorted halves into sorted array\n`;
      explanation += `4. **Base Case**: Arrays of size 0 or 1 are already sorted\n\n`;
      explanation += `**Key Points:**\n`;
      explanation += `• Time Complexity: O(n log n) in all cases\n`;
      explanation += `• Space Complexity: O(n) for temporary arrays\n`;
      explanation += `• Stable: Yes`;
    } else if (codeLower.includes('binary_search') || codeLower.includes('binary search')) {
      explanation += `**How Binary Search Works:**\n\n`;
      explanation += `1. **Requirement**: Array must be sorted\n`;
      explanation += `2. **Divide**: Compare target with middle element\n`;
      explanation += `3. **Conquer**: If equal, found! If smaller, search left half; if larger, search right half\n`;
      explanation += `4. **Repeat**: Continue until found or search space is empty\n\n`;
      explanation += `**Key Points:**\n`;
      explanation += `• Time Complexity: O(log n)\n`;
      explanation += `• Space Complexity: O(1) iterative, O(log n) recursive\n`;
      explanation += `• Much faster than linear search for large arrays`;
    } else if (codeLower.includes('linear_search') || codeLower.includes('linear search')) {
      explanation += `**How Linear Search Works:**\n\n`;
      explanation += `1. **Iterate**: Go through each element sequentially\n`;
      explanation += `2. **Compare**: Check if current element matches target\n`;
      explanation += `3. **Return**: Return index if found, -1 if not found\n\n`;
      explanation += `**Key Points:**\n`;
      explanation += `• Time Complexity: O(n)\n`;
      explanation += `• Space Complexity: O(1)\n`;
      explanation += `• Works on unsorted arrays`;
    } else if (codeLower.includes('bfs') || codeLower.includes('breadth')) {
      explanation += `**How BFS (Breadth-First Search) Works:**\n\n`;
      explanation += `1. **Queue**: Start with initial node in queue\n`;
      explanation += `2. **Visit**: Mark node as visited, add to result\n`;
      explanation += `3. **Enqueue**: Add all unvisited neighbors to queue\n`;
      explanation += `4. **Repeat**: Process queue until empty\n\n`;
      explanation += `**Key Points:**\n`;
      explanation += `• Uses Queue (FIFO)\n`;
      explanation += `• Time Complexity: O(V + E)\n`;
      explanation += `• Space Complexity: O(V)\n`;
      explanation += `• Finds shortest path in unweighted graphs`;
    } else if (codeLower.includes('dfs') || codeLower.includes('depth')) {
      explanation += `**How DFS (Depth-First Search) Works:**\n\n`;
      explanation += `1. **Stack**: Start with initial node (recursive or iterative)\n`;
      explanation += `2. **Visit**: Mark node as visited, add to result\n`;
      explanation += `3. **Recurse**: Visit all unvisited neighbors\n`;
      explanation += `4. **Backtrack**: Return when no more unvisited neighbors\n\n`;
      explanation += `**Key Points:**\n`;
      explanation += `• Uses Stack (LIFO) - naturally via recursion\n`;
      explanation += `• Time Complexity: O(V + E)\n`;
      explanation += `• Space Complexity: O(V)\n`;
      explanation += `• Goes as deep as possible before backtracking`;
    } else {
      // Generic code explanation
      explanation += `**Code Explanation:**\n\n`;
      
      // Count functions
      const funcCount = (code.match(/def\s+\w+|function\s+\w+|\w+\s*\(/g) || []).length;
      if (funcCount > 0) {
        explanation += `• **Functions Defined**: ${funcCount}\n`;
      }

      // Check for loops
      if (codeLower.includes('for ') || codeLower.includes('while ')) {
        explanation += `• **Contains Loops**: Yes\n`;
      }

      // Check for conditionals
      if (codeLower.includes('if ') || codeLower.includes('else')) {
        explanation += `• **Contains Conditionals**: Yes\n`;
      }

      // Check for print/output
      if (codeLower.includes('print') || codeLower.includes('printf') || codeLower.includes('cout')) {
        explanation += `• **Output Statements**: Yes\n`;
      }

      explanation += `\n**Main Logic:**\n`;
      if (lines.length > 0) {
        const firstLines = lines.slice(0, 5).join('\n');
        explanation += `The code starts with:\n\`\`\`\n${firstLines}\n\`\`\`\n\n`;
      }
      explanation += `This program contains ${lines.length} lines of code. `;
      explanation += `You can see the flowchart visualization on the right to understand the flow!`;
    }

    return explanation;
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {!isOpen && (
        <button 
          className="chatbot-toggle"
          onClick={() => setIsOpen(true)}
          aria-label="Open chatbot"
        >
          💬
        </button>
      )}
      
      {isOpen && (
        <div className="chatbot-container">
          <div className="chatbot-header">
            <h3>Chat Assistant</h3>
            <button 
              className="chatbot-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              ×
            </button>
          </div>
          
          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`chatbot-message ${msg.type}`}>
                {msg.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          <div className="chatbot-input-area">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="chatbot-input"
            />
            <button 
              onClick={sendMessage}
              className="chatbot-send"
              disabled={!inputValue.trim()}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}

