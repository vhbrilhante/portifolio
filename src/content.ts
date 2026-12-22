/* Contatos e links do site num lugar só. */
export const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`

export const EMAIL = "vhbrilhante.dev@gmail.com"
export const LINKEDIN = "https://www.linkedin.com/in/vhbrilhante/"
export const GITHUB = "https://github.com/vhbrilhante"
export const INSTAGRAM = "https://www.instagram.com/brilhantevh/"
/** PDFs feitos com os .tex da pasta curriculo/. */
export const CURRICULO = { en: asset("curriculo/victor-brilhante-resume.pdf"), pt: asset("curriculo/victor-brilhante-curriculo.pdf") }
