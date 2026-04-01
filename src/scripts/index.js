/*
  Файл index.js является точкой входа в наше приложение
  и только он должен содержать логику инициализации нашего приложения
  используя при этом импорты из других файлов

  Из index.js не допускается что то экспортировать
*/

import { createCardElement, deleteCard, likeCard } from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";
import { enableValidation, clearValidation } from "./components/validation.js";
import { getUserInfo, getCardList, setUserInfo, setUserAvatar, newCard, deleteCardServer, changeLikeCardStatus } from "./components/api.js";

// DOM узлы
const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(".popup__input_type_description");

const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");

const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");

const deleteModal = document.querySelector(".popup_type_remove-card");
const cardInfoModalWindow = document.querySelector(".popup_type_info");
const cardInfoModalInfoListTemplate = document.getElementById("popup-info-definition-template");
const popupInfoUserPreviewTemplate = document.getElementById("popup-info-user-preview-template");

// Создание объекта с настройками валидации
const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

const loadingRender = (button, isLoading, loadingText, stopLoadingText) => {
  button.textContent = isLoading ? loadingText : stopLoadingText;
};
  
let cardToDelete = null;
let cardIdToDelte = null;
const handleDeleteCard = (cardElement, cardId) => {
  openModalWindow(deleteModal);
  cardToDelete = cardElement;
  cardIdToDelte = cardId;
};

deleteModal.addEventListener("submit", (evt) => {
  evt.preventDefault();
  loadingRender(evt.submitter, true, "Удаление...", "Да");
  deleteCardServer(cardIdToDelte)
    .then(() => {
      deleteCard(cardToDelete);
    })
    .catch((err) => { console.log(err); })
    .finally(() => {
      loadingRender(evt.submitter, false, "Удаление...", "Да");
      closeModalWindow(deleteModal);
    });
});

const hadleLikeCard = (cardElement, cardId) => {
  const isLiked = cardElement.querySelector(".card__like-button").classList.contains("card__like-button_is-active");
  changeLikeCardStatus(cardId, isLiked)
    .then((cardData) => {
      likeCard(cardElement, cardData.likes.length);
    })
    .catch((err) => { console.log(err); });
};

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};

const handleProfileFormSubmit = (evt) => {
  evt.preventDefault();
  loadingRender(evt.submitter, true, "Сохранение...", "Сохранить");
  setUserInfo({
    name: profileTitleInput.value,
    about: profileDescriptionInput.value,
  })
    .then((userData) => {
      profileTitle.textContent = userData.name;
      profileDescription.textContent = userData.about;
    })
    .catch((err) => {
      console.log(err);
    })
    .finally(() => {
      loadingRender(evt.submitter, false, "Сохранение...", "Сохранить");
      closeModalWindow(profileFormModalWindow);
    });
};

const handleAvatarFromSubmit = (evt) => {
  evt.preventDefault();
  loadingRender(evt.submitter, true, "Сохранение...", "Сохранить");
  setUserAvatar({ avatar: avatarInput.value })
    .then((userData) => {
      profileAvatar.style.backgroundImage = `url(${userData.avatar})`;
    })
    .catch((err) => {
      console.log(err);
    })
    .finally(() => {
      loadingRender(evt.submitter, false, "Сохранение...", "Сохранить");
      closeModalWindow(avatarFormModalWindow);
    });
};

const handleCardFormSubmit = (evt) => {
  evt.preventDefault();
  loadingRender(evt.submitter, true, "Создание...", "Создать");
  newCard({
    name: cardNameInput.value,
    link: cardLinkInput.value
  })
    .then((cardData) => {
      placesWrap.prepend(
        createCardElement(
          cardData,
          cardData.owner,
          {
            onPreviewPicture: handlePreviewPicture,
            onLikeIcon: hadleLikeCard,
            onDeleteCard: handleDeleteCard,
            onInfoButton: handleInfoClick,
          }
        )
      );
    })
    .catch((err) => {
      console.log(err);
    })
    .finally(() => {
      loadingRender(evt.submitter, true, "Создание...", "Создать");
      closeModalWindow(cardFormModalWindow);
    });
};

const createNode = (template, selector) => {
  return template.content.querySelector(selector).cloneNode(true);
};

const formatDate = (date) =>
  date.toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const createInfoString = (title, discription) => {
  const popupInfoItem = createNode(cardInfoModalInfoListTemplate, ".popup__info-item");
  const popupInfoTerm = popupInfoItem.querySelector(".popup__info-term");
  const popupInfoDescription = popupInfoItem.querySelector(".popup__info-description");
  popupInfoTerm.textContent = title;
  popupInfoDescription.textContent = discription;
  return popupInfoItem;
};

const createLikeListItem = (liker) => {
  const popupLikeListItem = createNode(popupInfoUserPreviewTemplate, ".popup__list-item");
  popupLikeListItem.textContent = liker;
  return popupLikeListItem;
};

const handleInfoClick = (cardId) => {
  const cardInfoModalInfoList = cardInfoModalWindow.querySelector(".popup__info");
  const cardInfoModalLikesList = cardInfoModalWindow.querySelector(".popup__list");
  cardInfoModalInfoList.innerHTML = '';
  cardInfoModalLikesList.innerHTML = '';
  let aboutCard = null;
  let ownerCard = null;
  let likesCount = null;
  let likesList = null;
  let createdAt = null;
  getCardList()
    .then((cards) => {
      cards.forEach((card) => {
        if (card._id === cardId) {
          aboutCard = card.name;
          ownerCard = card.owner.name;
          likesCount = card.likes.length;
          likesList = card.likes;
          createdAt = card.createdAt;
        }
      });
      cardInfoModalInfoList.append(
        createInfoString(
          "Описание:",
          aboutCard,
        ),
        createInfoString(
          "Дата создания:",
          formatDate(new Date(createdAt)),
        ),
        createInfoString(
          "Владелец:",
          ownerCard,
        ),
        createInfoString(
          "Количество лайков:",
          likesCount,
        )
      );
      likesList.forEach((liker) => {
        cardInfoModalLikesList.append(
          createLikeListItem(
            liker.name
          )
        );
      });
      openModalWindow(cardInfoModalWindow);
    })
    .catch((err) => {
      console.log(err);
    });
};

// EventListeners
profileForm.addEventListener("submit", handleProfileFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFromSubmit);

openProfileFormButton.addEventListener("click", () => {
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;
  clearValidation(profileForm, validationSettings);
  openModalWindow(profileFormModalWindow);
});

profileAvatar.addEventListener("click", () => {
  avatarForm.reset();
  openModalWindow(avatarFormModalWindow);
});

openCardFormButton.addEventListener("click", () => {
  cardForm.reset();
  openModalWindow(cardFormModalWindow);
});

//настраиваем обработчики закрытия попапов
const allPopups = document.querySelectorAll(".popup");
allPopups.forEach((popup) => {
  setCloseModalWindowEventListeners(popup);
});

// включение валидации
enableValidation(validationSettings);

Promise.all([getCardList(), getUserInfo()])
  .then(([cards, userData]) => {
    cards.forEach((data) => {
      placesWrap.append(
        createCardElement(data, userData, {
          onPreviewPicture: handlePreviewPicture,
          onLikeIcon: hadleLikeCard,
          onDeleteCard: handleDeleteCard,
          onInfoButton: handleInfoClick,
        })
      );
    });
    profileTitle.textContent = userData.name;
    profileAvatar.style.backgroundImage = `url(${userData.avatar})`;
    profileDescription.textContent = userData.about;
  })
  .catch((err) => {
    console.log(err); // В случае возникновения ошибки выводим её в консоль
  });