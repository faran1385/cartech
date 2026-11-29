/**
 * Remembers that someone left the basket to log in, so they are brought back.
 * A flag rather than a URL, so a crafted link cannot redirect anyone, and it
 * survives moving between log in, sign up and password reset.
 */
const key = "cartech-return-to-basket";

export function returnToBasketAfterLogin() {
  try {
    sessionStorage.setItem(key, "1");
  } catch {
    // Storage blocked: logging in just lands on the usual page.
  }
}

/** True once, if the basket asked to be returned to. */
export function takeReturnToBasket() {
  try {
    const wanted = sessionStorage.getItem(key) === "1";
    sessionStorage.removeItem(key);
    return wanted;
  } catch {
    return false;
  }
}
