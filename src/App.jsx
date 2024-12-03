import { Line } from 'react-chartjs-2';
import 'chart.js/auto';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';
import logopic from './assets/logo.jpg';
import View from './view';

const App = () => {
  const [tables, setTables] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [selectedAction, setSelectedAction] = useState(null); // Track the selected action
  const [selectedTables, setSelectedTables] = useState([]); // Track selected tables
  const [tableToView, setTableToView] = useState(null); // Track the table to view
  
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
    } else {
      fetchTableNames();
      fetchMetrics();
      const intervalId = setInterval(() => {
        fetchMetrics();
      }, 5000);
      return () => clearInterval(intervalId);
    }
  }, [navigate]);

  const fetchTableNames = async () => {
    try {
      const response = await fetch('http://localhost:5000/get_table_names');
      const data = await response.json();
      setTables(data);
    } catch (error) {
      console.error('Error fetching table names:', error);
    }
  };

  const fetchMetrics = async () => {
    try {
      const response = await fetch('http://localhost:5000/get_metrics');
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Error fetching metrics:', error);
    }
  };

  const handleOptionChange = (table, action) => {
    const newEntry = { name: table.table_name, action };

    if (action === 'View') {
      setTableToView(table.table_name); // Set the table to view
      setSelectedAction('View'); // Set action to "View"
    } else if (action === 'Update') {
      setSelectedAction('Update');
      setSelectedTables((prev) => [...prev, newEntry]);
    }
  };

  const sessionData = {
    labels: ['Active', 'Idle'],
    datasets: [{
      label: 'Sessions',
      data: [metrics.active_sessions, metrics.idle_sessions],
      backgroundColor: ['blue', 'green'],
    }]
  };

  const transactionData = {
    labels: ['Transactions', 'Commits', 'Rollbacks'],
    datasets: [{
      label: 'Transactions per Second',
      data: [metrics.total_transactions, metrics.xact_commit, metrics.xact_rollback],
      backgroundColor: ['orange', 'green', 'red'],
    }]
  };

  const tuplesInData = {
    labels: ['Inserted', 'Updated', 'Deleted'],
    datasets: [{
      label: 'Tuples In',
      data: [metrics.tup_inserted, metrics.tup_updated, metrics.tup_deleted],
      backgroundColor: ['blue', 'orange', 'red'],
    }]
  };

  const tuplesOutData = {
    labels: ['Fetched', 'Returned'],
    datasets: [{
      label: 'Tuples Out',
      data: [metrics.tup_fetched, metrics.tup_returned],
      backgroundColor: ['purple', 'yellow'],
    }]
  };

  return (
    <>
      <img src={logopic} alt="Logo" className='logo' />
      <h1 className='logotext'>Admin</h1>
      <div className="main-container">
        <div className='tabname'>Dashboard</div>
        {selectedTables.map((tableObj, index) => (
          <div key={index} className='viewboard'>
            <p>{tableObj.name} - {tableObj.action}
              <button className='close-button' onClick={() => setSelectedTables(prev => prev.filter((_, i) => i !== index))}>
                ×
              </button>
            </p>
          </div>
        ))}
      </div>
      <div className="horizontal-line"></div>

      <div className='dashboard'>
        <h2>Tables:</h2>
        <ul>
          {tables.map((table, index) => (
            <li key={index}>
              <div className='dropdown'>
                <button className='dropbtn'>{table.table_name}</button>
                <div className='dropdown-content'>
                  <a href='#' onClick={() => handleOptionChange(table, 'View')}>View</a>
                  <a href='#' onClick={() => handleOptionChange(table, 'Update')}>Update</a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className='graphs'>
        {selectedAction === 'View' ? (
          <View tableName={tableToView} /> // Pass table name to View component
        ) : (
          <>
            <div className='graph'>
              <h3>Sessions</h3>
              <Line data={sessionData} />
            </div>
            <div className='graph'>
              <h3>Transactions</h3>
              <Line data={transactionData} />
            </div>
            <div className='graph'>
              <h3>Tuples In</h3>
              <Line data={tuplesInData} />
            </div>
            <div className='graph'>
              <h3>Tuples Out</h3>
              <Line data={tuplesOutData} />
            </div>
          </>
        )}
      </div>
    </>
  );
};


export default App;

