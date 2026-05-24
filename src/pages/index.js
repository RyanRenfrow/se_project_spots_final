import {
  enableValidation,
  settings,
  resetValidation,
  disableButton,
} from "../scripts/validation.js";
import "./index.css";
import "core-js/stable";
import "regenerator-runtime/runtime";
import logo from "../images/logo.svg";
import avatar from "../images/avatar.jpg";
import pencil from "../images/pencil.svg";
import plus from "../images/plus.svg";
import Api from "../utils/Api.js";
import { setButtonText } from "../utils/helpers.js";

const headerLogoEl = document.querySelector(".header__logo");
const profileAvatarEl = document.querySelector(".profile__avatar");
const profilePencilIconEl = document.querySelector(".profile__pencil-icon");
const profilePlusIconEl = document.querySelector(".profile__plus-icon");

headerLogoEl.src = logo;
profileAvatarEl.src = avatar;
profilePencilIconEl.src = pencil;
profilePlusIconEl.src = plus;

const api = new Api({
  baseUrl: "https://around-api.en.tripleten-services.com/v1",
  headers: {
    authorization: "2d5adfdc-c80e-4242-9244-5cdf43aaa96e",
    "Content-Type": "application/json",
  },
});

const editProfileBtn = document.querySelector(".profile__edit-btn");
const editProfileModal = document.querySelector("#edit-profile-modal");
const editProfileForm = editProfileModal.querySelector(".modal__form");
const editProfileNameInput = editProfileModal.querySelector(
  "#profile-name-input",
);
const editProfileDescriptionInput = editProfileModal.querySelector(
  "#profile-description-input",
);
const newPostBtn = document.querySelector(".profile__add-btn");
const newPostModal = document.querySelector("#new-post-modal");
const newPostSubmitBtn = newPostModal.querySelector(".modal__submit-btn");

const profileNameEl = document.querySelector(".profile__name");
const profileDescriptionEl = document.querySelector(".profile__description");

const addCardFormElement = document.querySelector("#add-card-form");
const nameInput = document.querySelector("#card-caption-input");
const linkInput = document.querySelector("#card-image-input");

const modals = document.querySelectorAll(".modal");
const previewModal = document.querySelector("#preview-modal");
const previewImageEl = previewModal.querySelector(".modal__image");
const previewTitleEl = previewModal.querySelector(".modal__caption");

// Avatar Elements
const avatarEditBtn = document.querySelector(".profile__avatar-btn");
const avatarEditModal = document.querySelector("#avatarEdit-modal");
const avatarEditForm = document.querySelector("#edit-avatar-form");
const avatarLinkInput = document.querySelector("#avatar-image-input");

//Delete Card Element
const deleteModal = document.querySelector("#delete-modal");
const deleteForm = document.querySelector("#delete-form");
const deleteModalDeleteBtn = deleteModal.querySelector(".modal__button_delete");
const deleteModalCancelBtn = deleteModal.querySelector(".modal__button_cancel");

const cardTemplate = document
  .querySelector("#card-template")
  .content.querySelector(".card");
const cardsList = document.querySelector(".cards__list");

enableValidation(settings);

function handleEscapeKey(event) {
  if (event.key === "Escape") {
    const activeModal = document.querySelector(".modal_is-opened");
    closeModal(activeModal);
  }
}

function openModal(modal) {
  modal.classList.add("modal_is-opened");
  document.addEventListener("keydown", handleEscapeKey);
}

function closeModal(modal) {
  modal.classList.remove("modal_is-opened");
  document.removeEventListener("keydown", handleEscapeKey);
}

function getCardElement(data) {
  const cardElement = cardTemplate.cloneNode(true);
  cardElement.dataset.cardId = data._id;

  const cardImageEl = cardElement.querySelector(".card__image");
  const cardTitleEl = cardElement.querySelector(".card__title");
  const cardLikeBtnEl = cardElement.querySelector(".card__like-button");
  const cardDeleteBtnEl = cardElement.querySelector(".card__delete-button");

  cardImageEl.src = data.link;
  cardImageEl.alt = data.name;
  cardTitleEl.textContent = data.name;

  cardLikeBtnEl.classList.toggle("card__like-button_active", data.isLiked);

  cardLikeBtnEl.addEventListener("click", () => {
    const isLiked = cardLikeBtnEl.classList.contains(
      "card__like-button_active",
    );

    api
      .toggleLike(data._id, isLiked)
      .then((updatedCard) => {
        cardLikeBtnEl.classList.toggle(
          "card__like-button_active",
          updatedCard.isLiked,
        );
      })
      .catch((err) => {
        console.error(err);
      });
  });

  cardDeleteBtnEl.addEventListener("click", () => {
    deleteModalDeleteBtn.dataset.cardId = data._id;
    openModal(deleteModal);
  });

  cardImageEl.addEventListener("click", () => {
    previewImageEl.src = data.link;
    previewImageEl.alt = data.name;
    previewTitleEl.textContent = data.name;
    openModal(previewModal);
  });

  return cardElement;
}

function handleDeleteCard(event) {
  event.preventDefault();

  const cardId = deleteModalDeleteBtn.dataset.cardId;
  setButtonText(deleteModalDeleteBtn, true, "Deleting...", "Delete");

  api
    .deleteCard(cardId)
    .then(() => {
      const cardElement = document.querySelector(`[data-card-id="${cardId}"]`);
      if (cardElement) {
        cardElement.remove();
      }
      closeModal(deleteModal);
    })
    .catch((err) => {
      console.error(err);
    })
    .finally(() => {
      setButtonText(deleteModalDeleteBtn, false, "Deleting...", "Delete");
    });
}

function handleEditProfileClick() {
  editProfileNameInput.value = profileNameEl.textContent;
  editProfileDescriptionInput.value = profileDescriptionEl.textContent;
  resetValidation(
    editProfileForm,
    [editProfileNameInput, editProfileDescriptionInput],
    settings,
  );
  openModal(editProfileModal);
}

function handleEditProfileSubmit(evt) {
  evt.preventDefault();

  const submitBtn = editProfileForm.querySelector(".modal__submit-btn");
  setButtonText(submitBtn, true, "Saving...", "Save");

  api
    .editProfileInfo({
      name: editProfileNameInput.value,
      about: editProfileDescriptionInput.value,
    })
    .then((updatedUserInfo) => {
      profileNameEl.textContent = updatedUserInfo.name;
      profileDescriptionEl.textContent = updatedUserInfo.about;
      closeModal(editProfileModal);
    })
    .catch((err) => {
      console.error(err);
    })
    .finally(() => {
      setButtonText(submitBtn, false, "Saving...", "Save");
    });
}

function renderLoading(
  isLoading,
  button,
  buttonText = "Save",
  loadingText = "Saving...",
) {
  if (isLoading) {
    button.textContent = loadingText;
  } else {
    button.textContent = buttonText;
  }
}

function handleEditProfileSubmit(evt) {
  handleSubmit(() => {
    return api
      .editProfileInfo({
        name: editProfileNameInput.value,
        about: editProfileDescriptionInput.value,
      })
      .then((updatedUserInfo) => {
        profileNameEl.textContent = updatedUserInfo.name;
        profileDescriptionEl.textContent = updatedUserInfo.about;
        closeModal(editProfileModal);
      });
  }, evt);
}

function handleAddCardSubmit(evt) {
  handleSubmit(() => {
    return api
      .addCard({
        name: nameInput.value,
        link: linkInput.value,
      })
      .then((newCard) => {
        const cardElement = getCardElement(newCard);
        cardsList.prepend(cardElement);

        closeModal(newPostModal);
        disableButton(newPostSubmitBtn, settings);
      });
  }, evt);
}

function handleAvatarEditSubmit(evt) {
  handleSubmit(() => {
    return api
      .editAvatar({
        avatar: avatarLinkInput.value,
      })
      .then((updatedUserInfo) => {
        profileAvatarEl.src = updatedUserInfo.avatar;
        closeModal(avatarEditModal);
        disableButton(
          avatarEditForm.querySelector(".modal__submit-btn"),
          settings,
        );
      });
  }, evt);
}

api
  .getAppInfo()
  .then(([cards, userInfo]) => {
    profileNameEl.textContent = userInfo.name;
    profileDescriptionEl.textContent = userInfo.about;
    profileAvatarEl.src = userInfo.avatar;
    cards.forEach((cardData) => {
      const cardElement = getCardElement(cardData);
      cardsList.append(cardElement);
    });
  })
  .catch((err) => {
    console.error(err);
  });

deleteForm.addEventListener("submit", handleDeleteCard);
deleteModalCancelBtn.addEventListener("click", () => {
  closeModal(deleteModal);
});

modals.forEach((modal) => {
  modal.addEventListener("mousedown", (event) => {
    if (
      event.target.classList.contains("modal") ||
      event.target.classList.contains("modal__close-btn")
    ) {
      closeModal(modal);
    }
  });
});

newPostBtn.addEventListener("click", () => {
  openModal(newPostModal);
});
editProfileBtn.addEventListener("click", handleEditProfileClick);
avatarEditBtn.addEventListener("click", () => {
  openModal(avatarEditModal);
});

editProfileForm.addEventListener("submit", handleEditProfileSubmit);
addCardFormElement.addEventListener("submit", handleAddCardSubmit);
avatarEditForm.addEventListener("submit", handleAvatarEditSubmit);
