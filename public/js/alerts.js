export const hideAlert = () => {
  const element = document.querySelector('.alert');

  if (element) element.parentElement.removeChild(element);
};

export const showAlert = (type, message) => {
  hideAlert();

  const alertMarkup = `<div class="alert alert-${type} fade show position-fixed top-0 start-50 translate-middle-x mt-3" role="alert" style="z-index: 1050; min-width: 300px; text-align:center;">${message}</div>`;

  document.querySelector('body').insertAdjacentHTML('afterbegin', alertMarkup);

  setTimeout(hideAlert, 6000);
};
