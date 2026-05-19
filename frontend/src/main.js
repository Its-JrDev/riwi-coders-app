import "./style.css";
import Swal from "sweetalert2";
import { getElementById } from "./utils/getElementById";
import { authStore } from "./auth/store/authStore";
import { formLogin } from "./auth/components/formLogin";
import { riwiDatabase } from "./data/database";
import bcrypt from "bcryptjs";
import { logedPage } from "./pages/logedPage";

lucide.createIcons();

const app = getElementById("app");

const hashedPassword = bcrypt.hashSync("password123", 10);
console.log({ hashedPassword });

const getCoders = async (url) => {
  const response = await fetch(url);
  const { data } = await response.json();
  console.log(data);
};

// getCoders('http://localhost:3000/coders')

// authStore.loadData();

// const teamLeader = riwiDatabase[0];

// const logedPage = () => {
//   app.innerHTML = `
//   <aside>
//     <p>${authStore.user.name}</p>
//   </aside>
//   `;
// };

// const logoutPage = (isLoged) => {
//   const header = getElementById("header");
//   const footer = getElementById("footer");

//   if (!isLoged) {
//     header.style.display = "none";
//     footer.style.display = "none";
//     app.innerHTML = formLogin;

//     const form = getElementById("form_login");
//     form.addEventListener("submit", (e) => {
//       e.preventDefault();

//       const { email, password } = Object.fromEntries(new FormData(form));
//       authStore.onLogin(email, password, teamLeader);

//       logedPage();
//       logoutPage(authStore.isLoged);
//     });
//   } else {
//     header.style.display = "flex";

//     footer.style.display = "block";
//   }
// };

// if (!authStore.user) {
//   logoutPage(authStore.isLoged);
// } else {
//   logedPage();
// }

// logedPage(app);
