import type { useRouter } from 'expo-router';

type Router = ReturnType<typeof useRouter>;

/**
 * Lands on Home with nothing underneath it. Use this wherever a flow ends
 * (onboarding, sign-in, account creation, password reset, log out): a plain
 * replace or dismissTo leaves the flow's earlier screens in the stack, and an
 * iOS back swipe on Home would then reveal them.
 */
export function goHomeFresh(router: Router): void {
  if (router.canDismiss()) router.dismissAll();
  router.replace('/');
}
