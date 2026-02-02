import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Quiz({ quiz, user, triggerAuth }) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [allQuizzes, setAllQuizzes] = useState([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [attemptedCount, setAttemptedCount] = useState(0);

  useEffect(() => {
    // If we get an array of quizzes, set them up
    if (Array.isArray(quiz)) {
      setAllQuizzes(quiz);
    } else {
      setAllQuizzes([quiz]);
    }
  }, [quiz]);

  const currentQuiz = allQuizzes[currentQuizIndex];

  const handleOptionSelect = (option) => {
    if (!submitted) {
      setSelectedOption(option);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      triggerAuth('login', () => submitQuiz());
    } else {
      submitQuiz();
    }
  };

  const submitQuiz = async () => {
    if (!selectedOption) {
      alert('Please select an answer!');
      return;
    }

    try {
      const isCorrect = selectedOption === currentQuiz.correct_answer;
      const calculatedScore = isCorrect ? 1 : 0;
      
      // Update total score
      setTotalScore(prev => prev + calculatedScore);
      setAttemptedCount(prev => prev + 1);
      
      setScore(calculatedScore);
      setSubmitted(true);
      setShowResult(true);

      // Auto-hide result after 3 seconds
      setTimeout(() => {
        setShowResult(false);
      }, 3000);

      // Submit to backend if user is logged in
      if (user) {
        await axios.post('http://localhost:5000/api/quizzes/submit', {
          userId: user.id,
          quizId: currentQuiz.id,
          selectedAnswer: selectedOption,
          score: calculatedScore * 100
        });
      }

    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('Error submitting quiz. Please try again.');
    }
  };

  const handleNextQuestion = () => {
    if (currentQuizIndex < allQuizzes.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
      setSelectedOption(null);
      setSubmitted(false);
      setScore(null);
      setShowResult(false);
    } else {
      // Show final results when all quizzes are done
      const percentage = Math.round((totalScore / allQuizzes.length) * 100);
      alert(`Quiz Completed!\n\nResults:\n✅ Correct: ${totalScore}/${allQuizzes.length}\n📊 Score: ${percentage}%\n\n${percentage >= 70 ? 'Excellent work! 🎉' : 'Keep practicing! 💪'}`);
      
      // Reset for retry
      setCurrentQuizIndex(0);
      setSelectedOption(null);
      setSubmitted(false);
      setScore(null);
      setTotalScore(0);
      setAttemptedCount(0);
    }
  };

  const getOptionLetter = (index) => {
    return String.fromCharCode(65 + index); // A, B, C, D
  };

  if (!currentQuiz) {
    return <div className="loading">Loading quiz...</div>;
  }

  return (
    <div className="quiz-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ color: 'var(--primary-color)' }}>
          <i className="fas fa-question-circle"></i> {currentQuiz.title || 'Quiz'}
        </h3>
        <span style={{ 
          background: 'var(--light-bg)', 
          padding: '0.5rem 1rem', 
          borderRadius: '20px',
          fontWeight: '500',
          color: 'var(--accent-color)'
        }}>
          Question {currentQuizIndex + 1} of {allQuizzes.length}
        </span>
      </div>
      
      <p className="quiz-question">{currentQuiz.question}</p>
      
      <div className="quiz-options">
        {['A', 'B', 'C', 'D'].map((option, index) => (
          <button
            key={option}
            className={`quiz-option ${selectedOption === option ? 'selected' : ''}`}
            onClick={() => handleOptionSelect(option)}
            disabled={submitted}
          >
            <span style={{ 
              display: 'inline-block', 
              width: '30px', 
              height: '30px', 
              background: selectedOption === option ? 'var(--secondary-color)' : 'var(--accent-color)',
              color: 'white',
              borderRadius: '50%',
              textAlign: 'center',
              lineHeight: '30px',
              marginRight: '15px'
            }}>
              {option}
            </span>
            {currentQuiz[`option_${option.toLowerCase()}`]}
          </button>
        ))}
      </div>
      
      {showResult && (
        <div className={`quiz-result ${score === 1 ? 'result-correct' : 'result-incorrect'}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <i className={`fas ${score === 1 ? 'fa-check-circle' : 'fa-times-circle'}`} style={{ fontSize: '1.5rem' }}></i>
            <div>
              <strong>{score === 1 ? 'Correct!' : 'Incorrect!'}</strong>
              <div style={{ fontSize: '0.9rem', marginTop: '5px' }}>
                {score === 1 
                  ? 'Well done! You answered correctly.'
                  : `The correct answer is: ${currentQuiz.correct_answer}`
                }
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
        <button 
          className="submit-quiz"
          onClick={handleSubmit}
          disabled={!selectedOption || submitted}
        >
          <i className="fas fa-paper-plane"></i> {submitted ? 'Submitted' : 'Submit Answer'}
        </button>
        
        {submitted && currentQuizIndex < allQuizzes.length - 1 && (
          <button 
            className="vip-btn"
            onClick={handleNextQuestion}
            style={{ background: 'var(--success)' }}
          >
            <i className="fas fa-arrow-right"></i> Next Question
          </button>
        )}
        
        {submitted && currentQuizIndex === allQuizzes.length - 1 && (
          <button 
            className="vip-btn"
            onClick={handleNextQuestion}
            style={{ background: 'var(--success)' }}
          >
            <i className="fas fa-trophy"></i> Show Results
          </button>
        )}
      </div>
      
      {attemptedCount > 0 && (
        <div style={{ 
          marginTop: '1.5rem', 
          padding: '1rem', 
          background: 'var(--light-bg)', 
          borderRadius: '10px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>Progress: <strong>{attemptedCount}/{allQuizzes.length}</strong></span>
          <span>Score: <strong>{totalScore}/{allQuizzes.length}</strong></span>
          <span>Percentage: <strong>{Math.round((totalScore / allQuizzes.length) * 100)}%</strong></span>
        </div>
      )}
    </div>
  );
}

export default Quiz;