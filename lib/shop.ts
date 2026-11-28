// Fixed shop facts used where the admin value is missing or not in Georgian.
export const shopAddress='რაფიელ აგლაძის 16ა, ელიავას ბაზრობა';
/** The admin address when it is a real Georgian address, otherwise the known one. */
export const georgianAddress=(address:string)=>/[\u10D0-\u10FF]/.test(address)&&!/დასაზუსტ|დაგვიკავშირდით/.test(address)?address:shopAddress;
