// Written by scripts/bee3d-screens.mjs: the layers of both app screens, in points of a 393 x 852 screen: left, top, right, bottom.
export const SCREENS = {
 "login-base": [0, 0, 393, 852],
 "login-logo": [150, 112, 243, 182],
 "login-name": [90, 184, 303, 248],
 "login-google": [12, 308, 381, 376],
 "login-facebook": [12, 369, 381, 437],
 "login-apple": [12, 430, 381, 497],
 "login-or": [12, 516, 381, 544],
 "login-phone": [12, 552, 381, 620],
 "login-foot": [88, 712, 305, 830],
 "home-base": [0, 0, 393, 852],
 "home-pager": [164, 322, 226, 341],
 "home-story4": [341, 347, 393, 447],
 "home-head": [8, 80, 385, 144],
 "home-search": [6, 148, 386, 211],
 "home-banner": [5, 209, 388, 324],
 "home-story0": [10, 347, 92, 447],
 "home-story1": [92.9, 347, 174.9, 447],
 "home-story2": [175.8, 347, 257.8, 447],
 "home-story3": [258.7, 347, 340.7, 447],
} as const;
export type Layer = keyof typeof SCREENS;
