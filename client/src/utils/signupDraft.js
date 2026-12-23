const signupDraftKey = 'gd_signup_draft'

export function saveSignupDraft(draft) {
  try {
    window.sessionStorage.setItem(signupDraftKey, JSON.stringify(draft))
  } catch (error) {
    console.warn('Unable to temporarily save signup details.', error)
  }
}

export function readSignupDraft() {
  try {
    const storedDraft = window.sessionStorage.getItem(signupDraftKey)
    return storedDraft ? JSON.parse(storedDraft) : null
  } catch (error) {
    console.warn('Unable to read temporarily saved signup details.', error)
    window.sessionStorage.removeItem(signupDraftKey)
    return null
  }
}

export function clearSignupDraft() {
  try {
    window.sessionStorage.removeItem(signupDraftKey)
  } catch (error) {
    console.warn('Unable to clear temporarily saved signup details.', error)
  }
}
