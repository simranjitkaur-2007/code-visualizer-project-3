// API Base URL - always use relative path since backend serves static files
const API_BASE_URL = '/api';

// Fetch all algorithms
export const fetchAlgorithms = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/algorithms`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching algorithms:', error);
    throw error;
  }
};

// Fetch algorithm by ID
export const fetchAlgorithmById = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/algorithms/${id}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching algorithm:', error);
    throw error;
  }
};

// Fetch algorithm by name
export const fetchAlgorithmByName = async (name) => {
  try {
    const response = await fetch(`${API_BASE_URL}/algorithms/name/${encodeURIComponent(name)}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching algorithm by name:', error);
    throw error;
  }
};

// Visualize algorithm execution
export const visualizeAlgorithm = async (algorithm, input) => {
  try {
    const response = await fetch(`${API_BASE_URL}/visualize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ algorithm, input }),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error visualizing algorithm:', error);
    throw error;
  }
};

// Health check
export const checkHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error checking health:', error);
    throw error;
  }
};

// Parse code and generate flowchart
export const parseCodeToFlowchart = async (code, language) => {
  try {
    const response = await fetch(`${API_BASE_URL}/parse-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, language }),
    });
    
    // Get response text first to check if it's empty
    const text = await response.text();
    
    if (!text || text.trim().length === 0) {
      throw new Error('Server returned empty response. Please ensure the backend server is running on port 3001.');
    }
    
    // Check content type
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error(`Server returned non-JSON response: ${text.substring(0, 100)}`);
    }
    
    let data;
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      console.error('JSON parse error:', parseError, 'Response text:', text);
      throw new Error(`Invalid JSON response from server: ${text.substring(0, 200)}`);
    }
    
    if (!response.ok) {
      const error = new Error(data.error || data.message || `HTTP error! status: ${response.status}`);
      error.response = { data };
      throw error;
    }
    
    return data;
  } catch (error) {
    console.error('Error parsing code:', error);
    // If it's a network error, provide a more helpful message
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Please ensure the backend server is running on port 3001.');
    }
    // Re-throw if it's already our custom error
    if (error.message && (error.message.includes('Server returned') || error.message.includes('Cannot connect'))) {
      throw error;
    }
    throw error;
  }
};

// Execute code and get output
export const executeCode = async (code, language) => {
  try {
    const response = await fetch(`${API_BASE_URL}/execute-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, language }),
    });
    
    // Check if response is ok first
    if (!response.ok && response.status >= 500) {
      throw new Error(`Server error: ${response.status}. Please ensure the backend server is running on port 3001.`);
    }
    
    const text = await response.text();
    
    if (!text || text.trim().length === 0) {
      throw new Error('Server returned empty response. Please ensure the backend server is running on port 3001.');
    }
    
    let data;
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      throw new Error(`Invalid JSON response from server: ${text.substring(0, 200)}. Please ensure the backend server is running correctly.`);
    }
    
    // Even if response.ok is false, return the data if it has error info
    if (!response.ok && !data.error) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }
    
    return data;
    } catch (error) {
      console.error('Error executing code:', error);
      // Provide more helpful error messages
      if (error.name === 'TypeError' && (error.message.includes('fetch') || error.message.includes('Failed to fetch'))) {
        // Try to connect to verify server status
        try {
          const healthCheck = await fetch('http://localhost:3001/api/health').catch(() => null);
          if (!healthCheck || !healthCheck.ok) {
            throw new Error('Backend server is not running. Please start it with: cd backend && node server.js');
          }
        } catch (e) {
          throw new Error('Backend server is not running. Please start it with: cd backend && node server.js');
        }
        throw error;
      }
      // Re-throw if it's already our custom error
      if (error.message && (error.message.includes('Server') || error.message.includes('backend'))) {
        throw error;
      }
      throw error;
    }
};

