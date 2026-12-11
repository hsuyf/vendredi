import { firebaseConfig, hasFirebaseConfig } from './firebase-config.js';

let auth, provider, initialized = false;
let initializeError = '';

if (hasFirebaseConfig) {
  try {
    const [{ initializeApp }, { getAuth, GoogleAuthProvider, onAuthStateChanged,
      signInWithPopup, signOut }] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),
    ]);
    auth = getAuth(initializeApp(firebaseConfig));
    provider = new GoogleAuthProvider();
    initialized = true;
    var observeAuth = callback => onAuthStateChanged(auth, callback);
    var signIn = () => signInWithPopup(auth, provider);
    var signOutUser = () => signOut(auth);
  } catch (error) {
    initializeError = error.message || 'Firebase 初始化失敗';
  }
}

export { initialized, initializeError };
export const onUserChanged = callback => initialized
  ? observeAuth(callback)
  : callback(null);
export const signInWithGoogle = () => initialized
  ? signIn()
  : Promise.reject(new Error(initializeError || '請先填寫 src/firebase-config.js 的 Firebase Web 設定值。'));
export const signOutGoogle = () => initialized ? signOutUser() : Promise.resolve();
