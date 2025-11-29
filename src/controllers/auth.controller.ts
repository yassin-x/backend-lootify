import { sendEmail } from "../lib/email";
import { generateToken } from "../lib/generateToken";
import { db } from "../lib/prisma";
import { verifiedCodeGenerator } from "../lib/verifiedCodeGenerator";
import { catchError } from "../utils/CatchError";
import bcrypt from "bcryptjs";

// User SignUp
export const signUp = catchError(async (req, res) => {
  const { email, password, phoneNumber, fname, lname } = req.body;

  if (!email || !password || !phoneNumber || !fname || !lname) {
    return res.status(400).json({
      success: false,
      status: "error",
      message: "جميع الحقول مطلوبة",
    });
  }

  // Check if user already exists
  const existingUser = await db.user.findUnique({ where: { email } });

  if (existingUser) {
    res.status(400).json({
      success: false,
      message: "المستخدم موجود بالفعل",
      status: "fail",
    });
    return;
  }

  // logic to hash password would go here
  const passwordHashed = bcrypt.hashSync(password, 10);

  // logic to create user would go here
  const { code, expiresTimer } = verifiedCodeGenerator();

  const newUser = await db.user.create({
    data: {
      email,
      first_name: fname,
      last_name: lname,
      password: passwordHashed,
      phone_number: phoneNumber,
      verifiedCode: code,
      verifiedCodeExpires: expiresTimer,
    },
  });

  const { access_token } = generateToken(res, newUser.id);
  await sendEmail(
    newUser.email,
    "تحقق من الحساب الخاص بك",
    `كود التحقق: ${code}\n` +
      `سينتهي هذا الكود خلال 10 دقائق.\n\n` +
      `إذا لم تطلب هذا، يمكنك تجاهل هذا البريد الإلكتروني.\n` +
      "شكرا، فريق الدعم"
  );

  res.status(201).json({
    success: true,
    status: "success",
    message: "تم انشاء الحساب بنجاح",
    data: {
      user: {
        ...newUser,
        password: undefined,
      },
      tokens: {
        access_token,
      },
    },
  });
});

// User SignIn
export const signIn = catchError(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      status: "error",
      message: "جميع  الحقول مطلوبة",
    });
  }

  // Find user by email
  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    res.status(400).json({
      success: false,
      message: "المستخدم غير موجود",
      status: "fail",
    });
    return;
  }

  const isPasswordValid = bcrypt.compareSync(
    password,
    user?.password as string
  );

  if (!isPasswordValid) {
    res.status(400).json({
      success: false,
      message: "كلمة المرور غير صحيحة",
      status: "fail",
    });
    return;
  }

  const { access_token } = generateToken(res, user?.id as string);

  res.status(200).json({
    success: true,
    status: "success",
    message: "تم تسجيل الدخول بنجاح",
    data: {
      user: {
        ...user,
        password: undefined,
      },
      tokens: {
        access_token,
      },
    },
  });
});

// Verify email
export const verifyEmail = catchError(async (req, res) => {
  const { code } = req.body;
  const email = req.user?.email;

  if (!code) {
    return res.status(400).json({
      success: false,
      status: "error",
      message: "كود التحقق مطلوب",
    });
  }

  // Find user by email
  const user = await db.user.findUnique({ where: { email } });
  if (!user || user.verifiedEmail) {
    res.status(400).json({
      success: false,
      message: "المستخدم غير موجود",
      status: "fail",
    });
    return;
  }

  // Check if code matches and is not expired
  if (user?.verifiedCode !== code || user?.verifiedCodeExpires! < new Date()) {
    res.status(400).json({
      success: false,
      message: "كود التحقق خطئ او منتهي",
      status: "fail",
    });
    return;
  }

  // Update user's verifiedEmail status
  const updatedUser = await db.user.update({
    where: { email },
    data: {
      verifiedEmail: true,
      verifiedCode: null,
      verifiedCodeExpires: null,
    },
  });

  res.status(200).json({
    success: true,
    status: "success",
    message: "تم التحقق من الحساب بنجاح",
    data: {
      user: {
        ...updatedUser,
        password: undefined,
      },
    },
  });
});

// Resend verification code
export const resendVerificationCode = catchError(async (req, res) => {
  const user = req.user;

  if (!user || user.verifiedEmail) {
    res.status(400).json({
      success: false,
      message: "المستخدم غير موجود",
      status: "fail",
    });
    return;
  }

  const { code, expiresTimer } = verifiedCodeGenerator();

  await db.user.update({
    where: { id: user?.id },
    data: {
      verifiedCode: code,
      verifiedCodeExpires: expiresTimer,
    },
  });

  await sendEmail(
    user?.email as string,
    "تحقق من الحساب الخاص بك",
    `كود التحقق: ${code}\n` +
      `سينتهي هذا الكود خلال 10 دقائق.\n\n` +
      `إذا لم تطلب هذا، يمكنك تجاهل هذا البريد الإلكتروني.\n` +
      "شكرا، فريق الدعم"
  );
  res.status(200).json({
    success: true,
    status: "success",
    message: "تم ارسال رمز التحقق بنجاح",
  });
});

// Get user profile
export const profileUser = catchError(async (req, res) => {
  const user = req.user;
  res.status(200).json({
    success: true,
    status: "success",
    message: "تم استرجاع الملف الشخصي بنجاح",
    data: {
      user: {
        ...user,
        password: undefined,
      },
    },
  });
});

// User SignOut
export const signOut = catchError(async (req, res) => {
  res.clearCookie("refresh_token");
  res.status(200).json({
    success: true,
    status: "success",
    message: "تم تسجيل الخروج بنجاح",
  });
});

// Refresh Token
export const refreshToken = catchError(async (req, res) => {
  const user = req.user;
  const { access_token } = generateToken(res, user?.id as string);
  res.status(200).json({
    success: true,
    status: "success",
    message: "تم تحديث الجلسة بنجاح",
    data: {
      tokens: {
        access_token,
      },
    },
  });
});
