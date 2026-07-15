import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          {siteConfig.title}
        </Heading>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to="/quiz">
            Попробовать тренажер алфавитов 💡
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`Главная | ${siteConfig.title}`}
      description="Учебные материалы по корейскому и японскому">
      <HomepageHeader />
      <main style={{display: 'flex', justifyContent: 'center', padding: '4rem', fontSize: '1.2rem', textAlign: 'center'}}>
        <p>Добро пожаловать!<br/>Используйте кнопку "Уроки" в верхнем меню для начала обучения.</p>
      </main>
    </Layout>
  );
}
