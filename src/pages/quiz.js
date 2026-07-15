import React, { useState, useEffect, useCallback } from 'react';
import Layout from '@theme/Layout';
import { koreanAlphabet, hiraganaAlphabet, katakanaAlphabet } from '../data/alphabets';
import styles from './quiz.module.css';

const datasets = {
  korean: { label: '🇰🇷 Корейский', data: koreanAlphabet },
  hiragana: { label: '🇯🇵 Хирагана', data: hiraganaAlphabet },
  katakana: { label: '🇯🇵 Катакана', data: katakanaAlphabet }
};

function Flashcards({ data, lang }) {
  const [index, setIndex] = useState(0);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    setIndex(0);
    setShowDetails(false);
  }, [data]);

  const item = data[index] || {};

  const handleNext = () => {
    setIndex((i) => (i + 1) % data.length);
    setShowDetails(false);
  };
  
  const handlePrev = () => {
    setIndex((i) => (i - 1 + data.length) % data.length);
    setShowDetails(false);
  };

  const playSound = (e) => {
    e.stopPropagation();
    const u = new SpeechSynthesisUtterance(item.symbol);
    u.lang = lang === 'korean' ? 'ko-KR' : 'ja-JP';
    window.speechSynthesis.speak(u);
  };

  return (
    <div className={styles.cardsContainer}>
      <div className={styles.flashcard} onClick={() => setShowDetails(!showDetails)}>
        <button onClick={playSound} className={styles.soundBtn}>🔊</button>
        <div className={styles.symbol}>{item.symbol}</div>
        <div className={styles.reading} style={{ opacity: showDetails ? 1 : 0 }}>{item.reading}</div>
        <div className={styles.example} style={{ opacity: showDetails ? 1 : 0 }}>{item.example}</div>
      </div>
      <div className={styles.progress}>{index + 1} / {data.length}</div>
      <div className={styles.navButtons}>
        <button onClick={handlePrev} className={styles.navBtn}>◀ Назад</button>
        <button onClick={handleNext} className={styles.navBtn}>Вперёд ▶</button>
      </div>
    </div>
  );
}

function AlphabetTable({ data }) {
  const [filter, setFilter] = useState('');
  const filtered = data.filter(i => 
    i.symbol.includes(filter) || i.reading.includes(filter) || i.example.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className={styles.tableContainer}>
      <input 
        type="text" 
        placeholder="🔍 фильтр по символу, чтению или примеру..." 
        value={filter} 
        onChange={e => setFilter(e.target.value)}
        className={styles.filterInput}
      />
      <table className={styles.table}>
        <thead>
          <tr><th>Символ</th><th>Чтение</th><th>Пример</th></tr>
        </thead>
        <tbody>
          {filtered.map(i => (
            <tr key={i.symbol}>
              <td style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{i.symbol}</td>
              <td>{i.reading}</td>
              <td>{i.example}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function QuizMode({ data }) {
  const [question, setQuestion] = useState(null);
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [feedback, setFeedback] = useState(null); // opt symbol -> 'correct' | 'wrong'
  const [correctAnswer, setCorrectAnswer] = useState(null);

  const generateQuestion = useCallback(() => {
    if (data.length === 0) return;
    const qIndex = Math.floor(Math.random() * data.length);
    const q = data[qIndex];
    const opts = [q];
    
    // 3 random wrong answers
    while (opts.length < 4 && opts.length < data.length) {
      const w = data[Math.floor(Math.random() * data.length)];
      if (!opts.find(o => o.symbol === w.symbol)) opts.push(w);
    }
    
    setQuestion(q);
    setOptions(opts.sort(() => Math.random() - 0.5));
    setFeedback(null);
    setCorrectAnswer(null);
  }, [data]);

  useEffect(() => {
    setScore(0);
    setTotal(0);
    generateQuestion();
  }, [data, generateQuestion]);

  const handleAnswer = (opt) => {
    if (feedback) return;
    setTotal(t => t + 1);
    if (opt.symbol === question.symbol) {
      setFeedback({ [opt.symbol]: 'correct' });
      setScore(s => s + 1);
      setTimeout(generateQuestion, 1000);
    } else {
      setFeedback({ [opt.symbol]: 'wrong' });
      setCorrectAnswer(question.symbol);
      setTimeout(generateQuestion, 1500);
    }
  };

  if (!question) return null;

  return (
    <div className={styles.quizContainer}>
      <div className={styles.quizQuestion}>{question.symbol}</div>
      <div className={styles.quizOptions}>
        {options.map((o, idx) => {
          let optClass = '';
          if (feedback && feedback[o.symbol] === 'correct') optClass = styles.correct;
          else if (feedback && feedback[o.symbol] === 'wrong') optClass = styles.wrongOpt;
          else if (correctAnswer === o.symbol) optClass = styles.correct; // reveal correct if wrong
          
          return (
            <button 
              key={idx} 
              onClick={() => handleAnswer(o)}
              className={`${styles.quizOpt} ${optClass}`}
              disabled={!!feedback}
            >
              {o.reading}
            </button>
          );
        })}
      </div>
      <div className={styles.score}>Правильно: {score} / {total}</div>
    </div>
  );
}

export default function Quiz() {
  const [lang, setLang] = useState('korean');
  const [mode, setMode] = useState('cards');

  const data = datasets[lang].data;

  return (
    <Layout title="Тренажер алфавитов" description="Интерактивный тренажер для изучения хангыля, хираганы и катаканы">
      <div className={styles.container}>
        <h1 className={styles.title}>📖 Изучаем алфавиты</h1>
        
        <div className={styles.langSwitch}>
          {Object.entries(datasets).map(([k, v]) => (
            <button 
              key={k} 
              onClick={() => setLang(k)}
              className={`${styles.langBtn} ${lang === k ? styles.activeLang : ''}`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className={styles.modeTabs}>
          <button onClick={() => setMode('cards')} className={`${styles.modeBtn} ${mode === 'cards' ? styles.activeMode : ''}`}>📇 Карточки</button>
          <button onClick={() => setMode('table')} className={`${styles.modeBtn} ${mode === 'table' ? styles.activeMode : ''}`}>📊 Таблица</button>
          <button onClick={() => setMode('quiz')} className={`${styles.modeBtn} ${mode === 'quiz' ? styles.activeMode : ''}`}>✍️ Тест</button>
        </div>

        <div className={styles.content}>
          {mode === 'cards' && <Flashcards data={data} lang={lang} />}
          {mode === 'table' && <AlphabetTable data={data} />}
          {mode === 'quiz' && <QuizMode data={data} />}
        </div>
      </div>
    </Layout>
  );
}
