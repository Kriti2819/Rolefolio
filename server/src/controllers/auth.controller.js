import { loginUser, registerUser } from '../services/auth.service.js';

export async function register(request, response, next) {
  try {
    const user = await registerUser(request.validatedBody);
    response.status(201).json({ data: { user } });
  } catch (error) {
    next(error);
  }
}

export async function login(request, response, next) {
  try {
    const result = await loginUser(request.validatedBody);
    response.status(200).json({ data: result });
  } catch (error) {
    next(error);
  }
}
