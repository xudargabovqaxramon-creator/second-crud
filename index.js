const http = require("http");
const uuid = require("uuid");
const { read_File, write_File } = require("./file-maneger/fs");
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")


const opt = {
  "content-type": "application/json",
  "access-control-allow-origin": "*",
};
const myApp = http.createServer((req, res) => {
   const reqId = req.url.split("/")[req.url.split("/").length - 1];

    //  Dorixona sayti 

    // reqister
    if (req.method === "POST" && req.url === "/pharmacy_reg") {
      req.on("data", async (chunk) => {
        const data = JSON.parse(chunk)

        const {username, email , password} = data

        if (!username || !email || !password) {
          res.writeHead(400, opt)
          return res.end(JSON.stringify({
            message : "username, email, password kiriting"
          }))
        }

        const user = read_File("users.json")
        const findeduser = user.find((el) => el.email === email)

        if (findeduser) {
          res.writeHead(400, opt)
          return res.end(JSON.stringify({
            message : " foydalanuvchi mavjud"
          }))
        }

          const hash = await bcrypt.hash(password, 12)

          user.push({
            id : uuid.v4(),
            username,
            email,
            password : hash
          })

          write_File("users.json", user)

          res.writeHead(201, opt)
          res.end(JSON.stringify({
            message: "registered"
          }))
      })
    }


    // Log in


    if (req.method === "POST" && req.url === "/pharmacy_login") {
      req.on("data",async(chunk) =>{ 
        const data = JSON.parse(chunk)
        const {email, password} = data


        if ( !email || !password) {
          res.writeHead(400, opt)
          return res.end(JSON.stringify({
            message : " email, password kiriting"
          }))
        }

        const user = read_File("users.json")
        const findedusers = user.find((user) => user.email === email)

         
        if (!findedusers) {
          res.writeHead(400, opt)
          return res.end(JSON.stringify({
            message : " mavjud emas "
          }))
        }

        const decode = await bcrypt.compare(password, findedusers.password )


        if (decode) {
          const payload = {id: findedusers.id ,username: findedusers.username }
          const acces_token = jwt.sign(payload, "hello", {expiresIn:"10m"})

          res.writeHead(200, opt)
          return res.end(JSON.stringify({
            message : "succes",
            acces_token
          }))
        }else{
          res.writeHead(401, opt)
          res.end(JSON.stringify({
            message : "Wrong password"
          }))
        }
      })
    }





     //  Get

    if (req.method === "GET" && req.url === "/get_drug") {
    try {
      const file_d = read_File("drugs.json");
      
      res.writeHead(200, opt);
      res.end(JSON.stringify(file_d))
    } catch (error) {
      res.writeHead(500, opt);
      res.end(JSON.stringify({
        massage : error.message
      }))
    }
  }


  // post 

  if (req.method === "POST" && req.url === "/post_drug") {
    try{
      req.on("data" , (chunk) => {
        const data = JSON.parse(chunk)
        const {name, price, impact}  = data
        const file_d = read_File("drugs.json")
        file_d.push({
          id : uuid.v4(),
          name,
          price,
          impact
        })

        write_File("drugs.json", file_d)

        res. writeHead(200, opt)
        res.end(JSON.stringify({
          message : "added"
        }))
      })
    }catch (error) {
      res.writeHead(500, opt);
      res.end(JSON.stringify({
        massage : error.message
      }))
    }
  }






   //  one 

   if (req.method === "GET" && req.url === "/one_drug") {
    try{
        const file_d = read_File("drugs.json")
        const findedFile = file_d.find((item) => item.id === requstId) 
         if (!findedFile) {
        res.writeHead(404, opt);
        return res.end(
          JSON.stringify({
            message: "not found",
          })
        );
      }

    }catch (error) {
      res.writeHead(500, opt);
       res.end(JSON.stringify({
        massage : error.message
      }))
    }
   }

   // PUT

 if (req.method === "PUT" && req.url === `/drug_put/${reqId}`) {
    req.on("data", (chunk) => {
      const data = JSON.parse(chunk);
      const { name, price, impact } = data;
      const file_d = read_File("drugs.json");

      const find_file = file_d.find((item) => item.id === reqId);

      if (!find_file) {
        res.writeHead(404, opt);
        return res.end(
          JSON.stringify({
            message: "not found",
          })
        );
      }
      file_d.forEach(element => {
        if(element.id === reqId){
          element.name = name  ? name : element.name
          element.price = price  ? price : element.price
          element.impact = impact  ? impact : element.impact
        }
      })
      
      write_File("drugs.json" , file_d)
      res.writeHead(200,opt)
      res.end(JSON.stringify({
        message : "Updated"
      }))
    });
  }



  // Delete 

  if(req.method === "DELETE" && req.url === `/del_drug/${reqId}`){
    const file_d = read_File("drugs.json")
      const find_file = file_d.find((item) => item.id === reqId);

      if (!find_file) {
        res.writeHead(404, opt);
        return res.end(
          JSON.stringify({
            message: "not found",
          })
        );
      }

      file_d.forEach((item,index) =>{
        if (item.id === reqId) {
          file_d.splice(index, 1)
        }
      })

      write_File("drugs.json", file_d)
      res.writeHead(200, opt)
      res.end(JSON.stringify({
        message : "DELETEd"
      }))
  }





});




myApp.listen(3000, () => {
  console.log(" server running");
});
