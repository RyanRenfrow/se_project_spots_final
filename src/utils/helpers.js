export function setButtonText(submitBtn, isLoading, loadingText, defaultText) {
  if (isLoading) {
    submitBtn.textContent = loadingText;
  } else {
    submitBtn.textContent = defaultText;
  }
}
