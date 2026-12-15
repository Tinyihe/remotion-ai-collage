import React, { createContext, useContext } from 'react';

export const SharedPaperContext = createContext(false);
// Scene timing and video fixes stay enabled when the shared paper texture is off.
export const V2SceneContext = createContext(false);

export const useSharedPaperBackdrop = () => useContext(SharedPaperContext);
export const useV2Scene = () => useContext(V2SceneContext);
