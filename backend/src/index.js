import app from "./server.js";
import dotenv from "dotenv";
dotenv.config()

const PORT = process.env.APP_PORT;

(() => {

  console.log('arooo!!');
  
  app.listen(PORT, () => {
    console.log(`Esta app esta ejecutandose en el puerto ${PORT}`);
  });
})();
