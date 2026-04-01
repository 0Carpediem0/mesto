export const deleteCard = (cardElement) => {
  cardElement.remove();
};

export const likeCard = (cardElement, likesLength) => {
  const likeButton = cardElement.querySelector(".card__like-button");
  const cardCounter = cardElement.querySelector(".card__like-count");
  likeButton.classList.toggle("card__like-button_is-active");
  cardCounter.textContent = likesLength;
};

const getTemplate = () => {
  return document
    .getElementById("card-template")
    .content.querySelector(".card")
    .cloneNode(true);
};

export const createCardElement = (
  data, currentUser,
  { onPreviewPicture, onLikeIcon, onDeleteCard, onInfoButton }
) => {
  const cardElement = getTemplate();
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(".card__control-button_type_delete");
  const cardImage = cardElement.querySelector(".card__image");
  const cardCounter = cardElement.querySelector(".card__like-count");
  const infoButton = cardElement.querySelector(".card__control-button_type_info");

  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardElement.querySelector(".card__title").textContent = data.name;

  const isLiked = data.likes.some((user) => user._id === currentUser._id);
  cardCounter.textContent = data.likes.length;
  
  if (isLiked) { 
    likeButton.classList.add("card__like-button_is-active"); 
  }
  
  if (onLikeIcon) {
    likeButton.addEventListener("click", () => onLikeIcon(cardElement, data._id));
  }

  if (data.owner._id === currentUser._id) {
    deleteButton.addEventListener("click", () => onDeleteCard(cardElement, data._id));
  } else {
    deleteButton.remove();
  }

  if (onPreviewPicture) {
    cardImage.addEventListener("click", () => onPreviewPicture({ name: data.name, link: data.link }));
  }
  
  if (onInfoButton) {
    infoButton.addEventListener("click", () => onInfoButton(data._id));
  }

  return cardElement;
};