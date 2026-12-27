// 여러 언어로 적은 코드. DOM을 쓰지 않는다

// 언어 이름 → 코드. 언어가 하나뿐인 글은 이름을 비워 둔다
export const codesOf = ({ sql, code = sql }) => (typeof code === 'object' ? code : code ? { '': code } : {});

// 고른 언어가 이 단계에 없으면 맨 앞에 적은 원래 언어
export const languageOf = (codes, wanted) => (Object.hasOwn(codes, wanted) ? wanted : Object.keys(codes)[0]);
