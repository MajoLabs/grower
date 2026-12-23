export const en = {
  "language.label": "Language",
  "login.tagline": "Log in to see what your plants need today.",
  "login.username": "Username",
  "login.password": "Password",
  "login.submit": "Log in",
  "login.usernameRequired": "Enter your username.",
  "login.passwordRequired": "Enter your password.",
  "login.mismatch": "That username and password don't match.",
  "login.rateLimit": "Too many attempts. Wait a minute and try again.",
  "login.invalid": "Check your username and password, then try again.",
  "login.serverError": "Something went wrong on the server. Try again in a moment.",
  "login.offline": "Can't reach grower. Check your connection, then try again.",
} as const;

export type MessageKey = keyof typeof en;

export const ptBR: Record<MessageKey, string> = {
  "language.label": "Idioma",
  "login.tagline": "Entre para ver o que suas plantas precisam hoje.",
  "login.username": "Usuário",
  "login.password": "Senha",
  "login.submit": "Entrar",
  "login.usernameRequired": "Informe seu usuário.",
  "login.passwordRequired": "Informe sua senha.",
  "login.mismatch": "Usuário ou senha incorretos.",
  "login.rateLimit": "Muitas tentativas. Aguarde um minuto e tente novamente.",
  "login.invalid": "Confira seu usuário e sua senha e tente novamente.",
  "login.serverError": "Ocorreu um erro no servidor. Tente novamente em instantes.",
  "login.offline": "Não foi possível conectar ao grower. Verifique sua conexão e tente novamente.",
};
