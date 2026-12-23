// // import { db } from "../src/prisma/db.ts";
import {z} from 'zod'
import { prisma } from "../utils/db.js";


<<<<<<< Updated upstream
async function testDatabase(req, res) {
  try {
    const user = await db.orm.public.User.create({
      name: "Gourav Dutta",
      email: "gourav@example.com",
      phone: "9876543210",
      passwordHash: "test-password-hash",
    });

    console.log("Query run");
    console.log(user);

    return res.status(201).json({
      msg: "User inserted successfully",
      data: user,
    });
  } catch (error) {
    console.error("Error creating user:", error);

    return res.status(500).json({
      msg: "Failed to create user",
    });
  }
}


async function getData(req, res){
  try{
    const users = await db.orm.public.User
    .select("id", "name")
    .all();
    return res.status(200).json({
      msg: 'Data get',
      data: users
    })
  }catch (error) {
    console.error("Error creating user:", error);

    return res.status(500).json({
      msg: "Failed to get user",
    });
  }
}



const userSchema = z.object({
  name: z.string().min(1, "Providing your name is a must"),
  
})



// async function completProfile(req, res){
//   try{

//   }
// }


export {
  testDatabase as test,
  getData as getUsers
=======
// wrap function to handle errors and send appropriate responses
const wrap = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid request data", errors: error.issues });
    }
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
>>>>>>> Stashed changes
};



//Get user by name or email:  GET /api/users/search?q=<query>
export const searchUsers = wrap(async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  if (q.length < 2) return res.json({ users: [] });
  console.log("Searching users with query:",q, "for user:", req.user, q.length);

  const users = await prisma.user.findMany({
    where: {
      id: { not: req.user.id },
      isVerified: true,
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: q.toLowerCase() }, 
      ],
    },
    select: { id: true, name: true, bio: true },
    take: 20,
  });
  // res.json({ users });
  console.log("Users found:", users.length);
  for (const user of users) {
    console.log("User found:", user);
  }
  return res.status(200).json({
    data: users
  });
});



export const UpdateUserProfile = wrap(async (req, res) => {
  const userId = req.user.id;
  const {name, bio} =req.body;
  console.log("Updating user profile for userId:", userId, "with name:", name, "and bio:", bio);

  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const updatedUser = await prisma.user.update({
    where: {id: userId},
    data: {name, bio},
    select: {id: true, name: true, bio: true, email: true}
  });

  return res.status(200).json({
    message: "User profile updated successfully",
    data: updatedUser
  });
})



// async function getUserByEmail(req, res) {
//   try {
//       const userEmail = req.body.email;

//       const user = await prisma.user.findUnique({
//         where: {
//           email: userEmail
//         },
//         select: {
//           id: true,
//           name: true,
//           email: true
//         }
//       });

//       if(!user){
//         return res.status(404).json({
//           msg: "No user find with this email",
//         });
//       };

//     return res.status(200).json({
//       msg: "User found successfully",
//       data: user,
//     });
//   } catch (error) {
//     console.error("Error finding user:", error);

//     return res.status(500).json({
//       msg: "Failed to find user",
//     });
//   }
// }


// async function getAllUser(req, res){
//   try{
//     const users = await prisma.user.findAll({
//       select:{
//         id: true,
//         name: true,
//         email: true
//       }
//     });
//     if(!users){
//       return res.status(404).json({
//         msg: "No user found",
//       });
//     };
//     return res.status(200).json({
//       msg: 'Data get',
//       data: users
//     })
//   }catch (error) {
//     console.error("Error fetching user:", error);

//     return res.status(500).json({
//       msg: "Failed to get user",
//     });
//   }
// }





// export {
//   getUserByEmail as getUser,
//   getAllUser as getAllUsers
// };



