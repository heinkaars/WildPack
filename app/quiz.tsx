import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { docentFromLook } from '../components/ui';
import { QuizMessage, QuizView } from '../components/quiz/QuizView';
import { useAuth } from '../lib/auth';
import { useLifelist } from '../lib/lifelist-store';
import { QUIZ_NEEDS_ACCOUNT, QUIZ_QUESTIONS } from '../lib/quiz';
import { useDailyQuiz } from '../lib/quiz-store';
import { quizXp } from '../lib/xp';

/** Today's quiz, opened from the card on Home. */
export default function QuizScreen() {
  const router = useRouter();
  const { isAnonymous } = useAuth();
  const { dev } = useLocalSearchParams<{ dev?: string }>();
  const { profile, getEntry } = useLifelist();
  const { state, retry, answer } = useDailyQuiz();
  const docent = docentFromLook(profile.look);
  const close = () => router.back();

  // The quiz needs an account; a guest who lands here by a direct link goes home.
  // Development builds can open it as a guest through "Replay quiz (dev)".
  if (QUIZ_NEEDS_ACCOUNT && isAnonymous && !(__DEV__ && dev === '1')) return <Redirect href="/" />;

  switch (state.status) {
    case 'loading':
      return <QuizMessage docent={docent} title="Looking through your Pack…" busy onClose={close} />;
    case 'error':
      return <QuizMessage docent={docent} mood="sad" title="No quiz just yet" body={state.message} onRetry={retry} onClose={close} />;
    case 'empty':
      return <QuizMessage docent={docent} title="Nothing to ask yet" body="Capture your first animal and its quiz questions will follow." onClose={close} />;
    case 'done':
      return (
        <QuizMessage
          docent={docent}
          title="Quiz done for today"
          body={`${state.score} of ${QUIZ_QUESTIONS} right on the first try, +${quizXp(state.score)} XP. New quiz tomorrow.`}
          onClose={close}
        />
      );
    case 'ready':
      return (
        <QuizView
          questions={state.questions}
          answers={state.answers}
          reward={state.reward}
          docent={docent}
          photoFor={(slug) => getEntry(slug)?.photoUri || undefined}
          onAnswer={answer}
          onClose={close}
        />
      );
  }
}
