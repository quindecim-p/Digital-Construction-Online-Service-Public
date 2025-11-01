import React from 'react';
import SignUp from './components/SignUp';
import SignIn from './components/SignIn';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Система "Цифровое строительство"</h1>
        <div className="forms-container">
          <SignUp />
          <SignIn />
        </div>
      </header>
    </div>
  );
}

export default App;