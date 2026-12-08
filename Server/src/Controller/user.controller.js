// import { db } from "../src/prisma/db.ts";
import {z} from 'zod'


async function getUserByEmail(req, res) {
  try {
      const userEmail = req.body.email;

      const user = await prisma.user.findUnique({
        where: {
          email: userEmail
        },
        select: {
          id: true,
          name: true,
          email: true
        }
      });

      if(!user){
        return res.status(404).json({
          msg: "No user find with this email",
        });
      };

    return res.status(200).json({
      msg: "User found successfully",
      data: user,
    });
  } catch (error) {
    console.error("Error finding user:", error);

    return res.status(500).json({
      msg: "Failed to find user",
    });
  }
}


async function getAllUser(req, res){
  try{
    const users = await prisma.user.findAll({
      select:{
        id: true,
        name: true,
        email: true
      }
    });
    if(!users){
      return res.status(404).json({
        msg: "No user found",
      });
    };
    return res.status(200).json({
      msg: 'Data get',
      data: users
    })
  }catch (error) {
    console.error("Error fetching user:", error);

    return res.status(500).json({
      msg: "Failed to get user",
    });
  }
}





export {
  getUserByEmail as getUser,
  getAllUser as getAllUsers
};



