const fs = require("fs")

const read_File  = (file_name) =>{
    return JSON.parse(fs.readFileSync(`./data/${file_name}`,"utf-8"))
}


const write_File = (file_name, data) =>{
    fs.writeFileSync(`./data/${file_name}`,JSON.stringify(data, null ,4))
}

module.exports = {
    read_File, write_File
}