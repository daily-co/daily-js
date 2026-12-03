import EventEmitter from 'events';
import { dequal } from 'dequal';
import Bowser from 'bowser';
import {
  maybeProxyHttpsUrl,
  iframeUrlCandidates,
  baseDomainFromUrl,
  setResolvedBaseDomain,
} from './utils';
export { DAILY_BASE_DOMAINS } from './utils';
import * as Sentry from '@sentry/browser';

import {
  // re-export
  //
  // call states
  DAILY_STATE_NEW,
  DAILY_STATE_LOADING,
  DAILY_STATE_LOADED,
  DAILY_STATE_JOINING,
  DAILY_STATE_JOINED,
  DAILY_STATE_LEFT,
  DAILY_STATE_ERROR,
  // track states
  DAILY_TRACK_STATE_BLOCKED,
  DAILY_TRACK_STATE_OFF,
  DAILY_TRACK_STATE_SENDABLE,
  DAILY_TRACK_STATE_LOADING,
  DAILY_TRACK_STATE_INTERRUPTED,
  DAILY_TRACK_STATE_PLAYABLE,
  // meeting access
  DAILY_ACCESS_UNKNOWN,
  DAILY_ACCESS_LEVEL_FULL,
  DAILY_ACCESS_LEVEL_LOBBY,
  DAILY_ACCESS_LEVEL_NONE,
  // receive settings
  DAILY_RECEIVE_SETTINGS_BASE_KEY,
  DAILY_RECEIVE_SETTINGS_ALL_PARTICIPANTS_KEY,
  // error types
  DAILY_FATAL_ERROR_EJECTED,
  DAILY_FATAL_ERROR_NBF_ROOM,
  DAILY_FATAL_ERROR_NBF_TOKEN,
  DAILY_FATAL_ERROR_EOL,
  DAILY_FATAL_ERROR_EXP_ROOM,
  DAILY_FATAL_ERROR_EXP_TOKEN,
  DAILY_FATAL_ERROR_NO_ROOM,
  DAILY_FATAL_ERROR_MEETING_FULL,
  DAILY_FATAL_ERROR_NOT_ALLOWED,
  DAILY_FATAL_ERROR_CONNECTION,
  DAILY_CAMERA_ERROR_CAM_IN_USE,
  DAILY_CAMERA_ERROR_MIC_IN_USE,
  DAILY_CAMERA_ERROR_CAM_AND_MIC_IN_USE,
  DAILY_CAMERA_ERROR_PERMISSIONS,
  DAILY_CAMERA_ERROR_UNDEF_MEDIADEVICES,
  DAILY_CAMERA_ERROR_NOT_FOUND,
  DAILY_CAMERA_ERROR_CONSTRAINTS,
  DAILY_CAMERA_ERROR_UNKNOWN,
  // events
  DAILY_EVENT_IFRAME_READY_FOR_LAUNCH_CONFIG,
  DAILY_EVENT_IFRAME_LAUNCH_CONFIG,
  DAILY_EVENT_THEME_UPDATED,
  DAILY_EVENT_LOADING,
  DAILY_EVENT_LOADED,
  DAILY_EVENT_LOAD_ATTEMPT_FAILED,
  DAILY_EVENT_STARTED_CAMERA,
  DAILY_EVENT_CAMERA_ERROR,
  DAILY_EVENT_JOINING_MEETING,
  DAILY_EVENT_JOINED_MEETING,
  DAILY_EVENT_LEFT_MEETING,
  DAILY_EVENT_PARTICIPANT_JOINED,
  DAILY_EVENT_PARTICIPANT_UPDATED,
  DAILY_EVENT_PARTICIPANT_LEFT,
  DAILY_EVENT_PARTICIPANT_COUNTS_UPDATED,
  DAILY_EVENT_TRACK_STARTED,
  DAILY_EVENT_TRACK_STOPPED,
  DAILY_EVENT_RECORDING_STARTED,
  DAILY_EVENT_RECORDING_STOPPED,
  DAILY_EVENT_REMOTE_MEDIA_PLAYER_STARTED,
  DAILY_EVENT_REMOTE_MEDIA_PLAYER_UPDATED,
  DAILY_EVENT_REMOTE_MEDIA_PLAYER_STOPPED,
  DAILY_EVENT_TRANSCRIPTION_STARTED,
  DAILY_EVENT_TRANSCRIPTION_STOPPED,
  DAILY_EVENT_TRANSCRIPTION_ERROR,
  DAILY_EVENT_RECORDING_STATS,
  DAILY_EVENT_RECORDING_ERROR,
  DAILY_EVENT_RECORDING_UPLOAD_COMPLETED,
  DAILY_EVENT_ERROR,
  DAILY_EVENT_APP_MSG,
  DAILY_EVENT_TRANSCRIPTION_MSG,
  DAILY_EVENT_LOCAL_SCREEN_SHARE_STARTED,
  DAILY_EVENT_LOCAL_SCREEN_SHARE_STOPPED,
  DAILY_EVENT_LOCAL_SCREEN_SHARE_CANCELED,
  DAILY_EVENT_NETWORK_QUALITY_CHANGE,
  DAILY_EVENT_CPU_LOAD_CHANGE,
  DAILY_EVENT_FACE_COUNTS_UPDATED,
  DAILY_EVENT_ACTIVE_SPEAKER_CHANGE,
  DAILY_EVENT_ACTIVE_SPEAKER_MODE_CHANGE,
  DAILY_EVENT_FULLSCREEN,
  DAILY_EVENT_EXIT_FULLSCREEN,
  DAILY_EVENT_NETWORK_CONNECTION,
  DAILY_EVENT_RECORDING_DATA,
  DAILY_EVENT_LIVE_STREAMING_STARTED,
  DAILY_EVENT_LIVE_STREAMING_UPDATED,
  DAILY_EVENT_LIVE_STREAMING_STOPPED,
  DAILY_EVENT_LIVE_STREAMING_ERROR,
  DAILY_EVENT_LANG_UPDATED,
  DAILY_EVENT_SHOW_LOCAL_VIDEO_CHANGED,
  DAILY_EVENT_ACCESS_STATE_UPDATED,
  DAILY_EVENT_MEETING_SESSION_SUMMARY_UPDATED,
  DAILY_EVENT_MEETING_SESSION_STATE_UPDATED,
  DAILY_EVENT_MEETING_SESSION_DATA_ERROR,
  DAILY_EVENT_WAITING_PARTICIPANT_ADDED,
  DAILY_EVENT_WAITING_PARTICIPANT_REMOVED,
  DAILY_EVENT_WAITING_PARTICIPANT_UPDATED,
  DAILY_EVENT_RECEIVE_SETTINGS_UPDATED,
  DAILY_EVENT_INPUT_SETTINGS_UPDATED,
  DAILY_EVENT_NONFATAL_ERROR,
  DAILY_EVENT_SIDEBAR_VIEW_CHANGED,
  DAILY_EVENT_BREAKOUT_SESSION_STARTED,
  DAILY_EVENT_BREAKOUT_SESSION_STOPPED,

  // internals
  //
  DAILY_METHOD_SET_THEME,
  DAILY_METHOD_START_CAMERA,
  DAILY_METHOD_SET_INPUT_DEVICES,
  DAILY_METHOD_SET_OUTPUT_DEVICE,
  DAILY_METHOD_GET_INPUT_DEVICES,
  DAILY_METHOD_JOIN,
  DAILY_METHOD_LEAVE,
  DAILY_METHOD_UPDATE_PARTICIPANT,
  DAILY_METHOD_UPDATE_PARTICIPANTS,
  DAILY_METHOD_LOCAL_AUDIO,
  DAILY_METHOD_LOCAL_VIDEO,
  DAILY_METHOD_SET_ALLOW_LOCAL_AUDIO,
  DAILY_METHOD_SET_ALLOW_LOCAL_VIDEO,
  DAILY_METHOD_START_SCREENSHARE,
  DAILY_METHOD_STOP_SCREENSHARE,
  DAILY_METHOD_START_RECORDING,
  DAILY_METHOD_UPDATE_RECORDING,
  DAILY_METHOD_STOP_RECORDING,
  DAILY_METHOD_LOAD_CSS,
  DAILY_METHOD_SET_BANDWIDTH,
  DAILY_METHOD_GET_CALC_STATS,
  DAILY_METHOD_ENUMERATE_DEVICES,
  DAILY_METHOD_CYCLE_CAMERA,
  DAILY_METHOD_CYCLE_MIC,
  DAILY_METHOD_APP_MSG,
  DAILY_METHOD_ADD_FAKE_PARTICIPANT,
  DAILY_METHOD_SET_SHOW_NAMES,
  DAILY_METHOD_SET_SHOW_LOCAL_VIDEO,
  DAILY_METHOD_SET_SHOW_PARTICIPANTS_BAR,
  DAILY_METHOD_SET_ACTIVE_SPEAKER_MODE,
  DAILY_METHOD_GET_LANG,
  DAILY_METHOD_SET_LANG,
  DAILY_METHOD_SET_PROXYURL,
  DAILY_METHOD_SET_ICE_CONFIG,
  DAILY_METHOD_GET_MEETING_SESSION,
  DAILY_METHOD_SET_SESSION_DATA,
  DAILY_METHOD_ROOM,
  DAILY_METHOD_GET_NETWORK_TOPOLOGY,
  DAILY_METHOD_SET_NETWORK_TOPOLOGY,
  DAILY_METHOD_SET_PLAY_DING,
  DAILY_METHOD_SET_SUBSCRIBE_TO_TRACKS_AUTOMATICALLY,
  DAILY_METHOD_START_LIVE_STREAMING,
  DAILY_METHOD_UPDATE_LIVE_STREAMING,
  DAILY_METHOD_UPDATE_LIVE_STREAMING_ENDPOINTS,
  UPDATE_LIVE_STREAMING_ENDPOINTS_OP,
  DAILY_METHOD_STOP_LIVE_STREAMING,
  DAILY_METHOD_START_TRANSCRIPTION,
  DAILY_METHOD_UPDATE_TRANSCRIPTION,
  DAILY_METHOD_STOP_TRANSCRIPTION,
  DAILY_CUSTOM_TRACK,
  DAILY_METHOD_GET_CAMERA_FACING_MODE,
  DAILY_METHOD_SET_USER_NAME,
  DAILY_METHOD_SET_USER_DATA,
  DAILY_METHOD_PREAUTH,
  DAILY_METHOD_REQUEST_ACCESS,
  DAILY_METHOD_UPDATE_WAITING_PARTICIPANT,
  DAILY_METHOD_UPDATE_WAITING_PARTICIPANTS,
  DAILY_METHOD_GET_SINGLE_PARTICIPANT_RECEIVE_SETTINGS,
  DAILY_METHOD_UPDATE_RECEIVE_SETTINGS,
  DAILY_JS_VIDEO_PROCESSOR_TYPES as VIDEO_PROCESSOR_TYPES,
  DAILY_JS_AUDIO_PROCESSOR_TYPES as AUDIO_PROCESSOR_TYPES,
  DAILY_METHOD_UPDATE_INPUT_SETTINGS,
  DAILY_METHOD_START_REMOTE_MEDIA_PLAYER,
  DAILY_METHOD_STOP_REMOTE_MEDIA_PLAYER,
  DAILY_METHOD_UPDATE_REMOTE_MEDIA_PLAYER,
  DAILY_JS_REMOTE_MEDIA_PLAYER_SETTING,
  DAILY_PRESELECTED_BG_IMAGE_URLS_LENGTH,
  DAILY_SUPPORTED_BG_IMG_TYPES,
  DAILY_METHOD_UPDATE_CUSTOM_TRAY_BUTTONS,
  DAILY_EVENT_CUSTOM_BUTTON_CLICK,
  DAILY_METHOD_SET_CAMERA,
  DAILY_METHOD_START_CUSTOM_TRACK,
  DAILY_METHOD_STOP_CUSTOM_TRACK,
  DAILY_EVENT_AVAILABLE_DEVICES_UPDATED,
  DAILY_EVENT_SELECTED_DEVICES_UPDATED,
  MAX_APP_MSG_SIZE,
  MAX_USER_DATA_SIZE,
  DAILY_REQUEST_FULLSCREEN,
  DAILY_EXIT_FULLSCREEN,
  DAILY_METHOD_TRANSMIT_LOG,
  DAILY_METHOD_GET_CPU_LOAD_STATS,
  DAILY_METHOD_SET_CUSTOM_INTEGRATIONS,
  DAILY_METHOD_GET_SIDEBAR_VIEW,
  DAILY_METHOD_SET_SIDEBAR_VIEW,
  DAILY_METHOD_START_CUSTOM_INTEGRATIONS,
  DAILY_METHOD_STOP_CUSTOM_INTEGRATIONS,
  DAILY_EVENT_SEND_SETTINGS_UPDATED,
  DAILY_METHOD_UPDATE_SEND_SETTINGS,
  DEFAULT_VIDEO_SEND_SETTINGS_PRESET_KEY,
  LOW_BANDWIDTH_VIDEO_SEND_SETTINGS_PRESET_KEY,
  HIGH_BANDWIDTH_VIDEO_SEND_SETTINGS_PRESET_KEY,
  MEDIUM_BANDWIDTH_VIDEO_SEND_SETTINGS_PRESET_KEY,
  DETAIL_OPTIMIZED_SCREEN_VIDEO_SEND_SETTINGS_PRESET_KEY,
  MOTION_OPTIMIZED_SCREEN_VIDEO_SEND_SETTINGS_PRESET_KEY,
  MOTION_AND_DETAIL_BALANCED_SCREEN_VIDEO_SEND_SETTINGS_PRESET_KEY,
  DEFAULT_SCREEN_VIDEO_SEND_SETTINGS_PRESET_KEY,
  DAILY_SCREEN_SHARE_ERROR_TYPE,
  DAILY_METHOD_TEST_WEBSOCKET_CONNECTIVITY,
  DAILY_METHOD_ABORT_TEST_WEBSOCKET_CONNECTIVITY,
  DAILY_METHOD_TEST_NETWORK_CONNECTIVITY,
  DAILY_METHOD_ABORT_TEST_NETWORK_CONNECTIVITY,
  DAILY_METHOD_START_LOCAL_AUDIO_LEVEL_OBSERVER,
  DAILY_METHOD_STOP_LOCAL_AUDIO_LEVEL_OBSERVER,
  DAILY_METHOD_START_REMOTE_PARTICIPANTS_AUDIO_LEVEL_OBSERVER,
  DAILY_METHOD_STOP_REMOTE_PARTICIPANTS_AUDIO_LEVEL_OBSERVER,
  DAILY_EVENT_LOCAL_AUDIO_LEVEL,
  DAILY_EVENT_REMOTE_PARTICIPANTS_AUDIO_LEVEL,
  DAILY_EVENT_CALL_MACHINE_INITIALIZED,
  DAILY_METHOD_STOP_TEST_P2P_CALL_QUALITY,
  DAILY_METHOD_TEST_CALL_QUALITY,
  DAILY_METHOD_STOP_TEST_CALL_QUALITY,
  DAILY_METHOD_TEST_P2P_CALL_QUALITY,
  DAILY_EVENT_TEST_COMPLETED,
  DAILY_METHOD_START_DIALOUT,
  DAILY_METHOD_START_DIALIN,
  DAILY_METHOD_SEND_DTMF,
  DAILY_METHOD_SIP_CALL_TRANSFER,
  DAILY_METHOD_STOP_DIALOUT,
  DAILY_METHOD_STOP_DIALIN,
  STOP_DIALIN_SCOPE_CALL,
  STOP_DIALIN_SCOPE_ENDPOINT,
  DAILY_EVENT_DIALIN_READY,
  DAILY_EVENT_DIALIN_CONNECTED,
  DAILY_EVENT_DIALIN_ERROR,
  DAILY_EVENT_DIALIN_STOPPED,
  DAILY_EVENT_DIALIN_WARNING,
  DAILY_EVENT_DIALOUT_CONNECTED,
  DAILY_EVENT_DTMF_EVENT,
  DAILY_EVENT_DIALOUT_ANSWERED,
  DAILY_EVENT_DIALOUT_ERROR,
  DAILY_EVENT_DIALOUT_STOPPED,
  DAILY_EVENT_DIALOUT_WARNING,
  ADAPTIVE_02_LAYERS_VIDEO_SEND_SETTINGS_PRESET_KEY,
  ADAPTIVE_03_LAYERS_VIDEO_SEND_SETTINGS_PRESET_KEY,
  DAILY_METHOD_UPDATE_SCREENSHARE,
  DAILY_EVENT_PICTURE_IN_PICTURE_STARTED,
  DAILY_EVENT_PICTURE_IN_PICTURE_STOPPED,
  SIP_SERVICE_PROVIDER_DAILY,
  SIP_SERVICE_PROVIDER_SIGNALWIRE,
  SIP_MODE_DIALIN,
  DAILY_METHOD_UPDATE_RAW_TRACKS_RECORDING,
} from './shared-with-pluot-core/CommonIncludes.js';
import {
  isReactNative,
  isReactNativeIOS,
  browserSupportsLocalAudioLevelObservers,
  browserVideoSupported_p,
  getUserAgent,
  isFullscreenSupported,
  isScreenSharingSupported,
  isVideoProcessingSupported,
  isAudioProcessingSupported,
  isAudioOutputSelectionDisallowed,
  isAndroidWeb,
} from './shared-with-pluot-core/Environment.js';
import WebMessageChannel from './shared-with-pluot-core/script-message-channels/WebMessageChannel';
import ReactNativeMessageChannel from './shared-with-pluot-core/script-message-channels/ReactNativeMessageChannel';
import { SessionDataUpdate } from './shared-with-pluot-core/SessionData.js';
import CallObjectLoader from './CallObjectLoader';
import {
  callObjectBundleUrl,
  getResolvedBaseDomain,
  randomStringId,
  validateHttpUrl,
} from './utils.js';
import * as Participant from './Participant';
import {
  addDeviceChangeListener,
  removeDeviceChangeListener,
} from './shared-with-pluot-core/DeviceChange.js';
import { isPlayable } from './shared-with-pluot-core/TrackStateUtil';
import { CanReceivePermission } from './shared-with-pluot-core/Permissions';

// call states
export {
  DAILY_STATE_NEW,
  DAILY_STATE_JOINING,
  DAILY_STATE_JOINED,
  DAILY_STATE_LEFT,
  DAILY_STATE_ERROR,
};

// track states
export {
  DAILY_TRACK_STATE_BLOCKED,
  DAILY_TRACK_STATE_OFF,
  DAILY_TRACK_STATE_SENDABLE,
  DAILY_TRACK_STATE_LOADING,
  DAILY_TRACK_STATE_INTERRUPTED,
  DAILY_TRACK_STATE_PLAYABLE,
};

// meeting access
export {
  DAILY_ACCESS_UNKNOWN,
  DAILY_ACCESS_LEVEL_FULL,
  DAILY_ACCESS_LEVEL_LOBBY,
  DAILY_ACCESS_LEVEL_NONE,
};

// receive settings
export {
  DAILY_RECEIVE_SETTINGS_BASE_KEY,
  DAILY_RECEIVE_SETTINGS_ALL_PARTICIPANTS_KEY,
};

// error types
export {
  DAILY_FATAL_ERROR_EJECTED,
  DAILY_FATAL_ERROR_NBF_ROOM,
  DAILY_FATAL_ERROR_NBF_TOKEN,
  DAILY_FATAL_ERROR_EOL,
  DAILY_FATAL_ERROR_EXP_ROOM,
  DAILY_FATAL_ERROR_EXP_TOKEN,
  DAILY_FATAL_ERROR_MEETING_FULL,
  DAILY_FATAL_ERROR_NO_ROOM,
  DAILY_FATAL_ERROR_NOT_ALLOWED,
  DAILY_FATAL_ERROR_CONNECTION,
  DAILY_CAMERA_ERROR_CAM_IN_USE,
  DAILY_CAMERA_ERROR_MIC_IN_USE,
  DAILY_CAMERA_ERROR_CAM_AND_MIC_IN_USE,
  DAILY_CAMERA_ERROR_PERMISSIONS,
  DAILY_CAMERA_ERROR_UNDEF_MEDIADEVICES,
  DAILY_CAMERA_ERROR_NOT_FOUND,
  DAILY_CAMERA_ERROR_CONSTRAINTS,
  DAILY_CAMERA_ERROR_UNKNOWN,
};

// events
export {
  DAILY_EVENT_IFRAME_READY_FOR_LAUNCH_CONFIG,
  DAILY_EVENT_IFRAME_LAUNCH_CONFIG,
  DAILY_EVENT_THEME_UPDATED,
  DAILY_EVENT_LOADING,
  DAILY_EVENT_LOADED,
  DAILY_EVENT_LOAD_ATTEMPT_FAILED,
  DAILY_EVENT_STARTED_CAMERA,
  DAILY_EVENT_CAMERA_ERROR,
  DAILY_EVENT_JOINING_MEETING,
  DAILY_EVENT_JOINED_MEETING,
  DAILY_EVENT_LEFT_MEETING,
  DAILY_EVENT_PARTICIPANT_JOINED,
  DAILY_EVENT_PARTICIPANT_UPDATED,
  DAILY_EVENT_PARTICIPANT_LEFT,
  DAILY_EVENT_PARTICIPANT_COUNTS_UPDATED,
  DAILY_EVENT_TRACK_STARTED,
  DAILY_EVENT_TRACK_STOPPED,
  DAILY_EVENT_RECORDING_STARTED,
  DAILY_EVENT_RECORDING_STOPPED,
  DAILY_EVENT_RECORDING_STATS,
  DAILY_EVENT_RECORDING_ERROR,
  DAILY_EVENT_RECORDING_UPLOAD_COMPLETED,
  DAILY_EVENT_REMOTE_MEDIA_PLAYER_STARTED,
  DAILY_EVENT_REMOTE_MEDIA_PLAYER_UPDATED,
  DAILY_EVENT_REMOTE_MEDIA_PLAYER_STOPPED,
  DAILY_EVENT_TRANSCRIPTION_STARTED,
  DAILY_EVENT_TRANSCRIPTION_STOPPED,
  DAILY_EVENT_TRANSCRIPTION_ERROR,
  DAILY_EVENT_ERROR,
  DAILY_EVENT_APP_MSG,
  DAILY_EVENT_TRANSCRIPTION_MSG,
  DAILY_EVENT_LOCAL_SCREEN_SHARE_STARTED,
  DAILY_EVENT_LOCAL_SCREEN_SHARE_STOPPED,
  DAILY_EVENT_LOCAL_SCREEN_SHARE_CANCELED,
  DAILY_EVENT_NETWORK_QUALITY_CHANGE,
  DAILY_EVENT_CPU_LOAD_CHANGE,
  DAILY_EVENT_FACE_COUNTS_UPDATED,
  DAILY_EVENT_ACTIVE_SPEAKER_CHANGE,
  DAILY_EVENT_ACTIVE_SPEAKER_MODE_CHANGE,
  DAILY_EVENT_FULLSCREEN,
  DAILY_EVENT_EXIT_FULLSCREEN,
  DAILY_EVENT_NETWORK_CONNECTION,
  DAILY_EVENT_RECORDING_DATA,
  DAILY_EVENT_LIVE_STREAMING_STARTED,
  DAILY_EVENT_LIVE_STREAMING_UPDATED,
  DAILY_EVENT_LIVE_STREAMING_STOPPED,
  DAILY_EVENT_LIVE_STREAMING_ERROR,
  DAILY_EVENT_LANG_UPDATED,
  DAILY_EVENT_ACCESS_STATE_UPDATED,
  DAILY_EVENT_MEETING_SESSION_SUMMARY_UPDATED,
  DAILY_EVENT_MEETING_SESSION_STATE_UPDATED,
  DAILY_EVENT_MEETING_SESSION_DATA_ERROR,
  DAILY_EVENT_WAITING_PARTICIPANT_ADDED,
  DAILY_EVENT_WAITING_PARTICIPANT_REMOVED,
  DAILY_EVENT_WAITING_PARTICIPANT_UPDATED,
  DAILY_EVENT_RECEIVE_SETTINGS_UPDATED,
  DAILY_EVENT_INPUT_SETTINGS_UPDATED,
  DAILY_EVENT_NONFATAL_ERROR,
};

/* global __sentryDSN__, __dailyJsVersion__, DailyNativeUtils */

const _callInstances = {};

function _addCallInstance(instance) {
  _callInstances[instance.callClientId] = instance;
}

// Audio modes for React Native: whether we should configure audio for video
// calls or audio calls (i.e. whether we should use speakerphone).
const NATIVE_AUDIO_MODE_VIDEO_CALL = 'video';
const NATIVE_AUDIO_MODE_VOICE_CALL = 'voice';
const NATIVE_AUDIO_MODE_IDLE = 'idle';

const MAX_RMP_FPS = 30;
const MIN_RMP_FPS = 1;
const MAX_SIMULCAST_LAYERS = 3;
const MAX_SCALE_RESOLUTION_BY = 8;
// The range the SFU accepts for the initial receive bitrate
const MIN_INITIAL_RECEIVE_BITRATE = 30000;
const MAX_INITIAL_RECEIVE_BITRATE = 4294967295;
const MAX_LAYER_BITRATE = 2500000;
const MIN_LAYER_BITRATE = 100000;

const DEFAULT_SESSION_STATE = isReactNative()
  ? { data: {} }
  : {
      data: {},
      topology: 'none',
    };

const EMPTY_PARTICIPANT_COUNTS = { present: 0, hidden: 0 };

// Valid ranges for simulcast encodings settings specifically for RMP
const rmpSimulcastEncodingsValidRanges = {
  maxBitrate: { min: MIN_LAYER_BITRATE, max: MAX_LAYER_BITRATE },
  maxFramerate: { min: MIN_RMP_FPS, max: MAX_RMP_FPS },
  scaleResolutionDownBy: { min: 1, max: MAX_SCALE_RESOLUTION_BY },
};

// Valid keys for simulcast encoding settings, generally
const simulcastEncodingsValidKeys = Object.keys(
  rmpSimulcastEncodingsValidRanges
);

const startRmpSettingsValidKeys = ['state', 'volume', 'simulcastEncodings'];
//
//
//

const reactNativeConfigType = {
  androidInCallNotification: {
    title: 'string',
    subtitle: 'string',
    iconName: 'string',
    disableForCustomOverride: 'boolean',
  },
  disableAutoDeviceManagement: {
    audio: 'boolean',
    video: 'boolean',
  },
};

const customTrayButtonsType = {
  id: {
    iconPath: 'string',
    iconPathDarkMode: 'string',
    label: 'string',
    tooltip: 'string',
    visualState: "'default' | 'sidebar-open' | 'active'",
  },
};

const customIntegrationsType = {
  id: {
    allow: 'string',
    controlledBy: "'*' | 'owners' | string[]",
    csp: 'string',
    iconURL: 'string',
    label: 'string',
    loading: "'eager' | 'lazy'",
    location: "'main' | 'sidebar'",
    name: 'string',
    referrerPolicy: 'string',
    sandbox: 'string',
    src: 'string',
    srcdoc: 'string',
    shared: "string[] | 'owners' | boolean",
  },
};

// aboutClient: optional key-value map for client info in logs. Validated on set.
// Per-domain timeout for iframe load failover. Slightly longer than the bundle
// loader's per-attempt timeout (20 s) so the bundle has a chance to finish on
// the first try before we abandon a domain and try the next.
const IFRAME_LOAD_TIMEOUT_MS = 25 * 1000;

const ABOUT_CLIENT_MAX_ENTRIES = 10;
const ABOUT_CLIENT_MAX_KEY_LENGTH = 64;
const ABOUT_CLIENT_MAX_VALUE_LENGTH = 256;
const ABOUT_CLIENT_KEY_REGEX = /^[a-zA-Z0-9_-]+$/;

function validateAboutClient(value) {
  if (value === undefined || value === null) return true;
  if (typeof value !== 'object' || Array.isArray(value)) return false;
  const entries = Object.entries(value);
  if (entries.length > ABOUT_CLIENT_MAX_ENTRIES) return false;
  for (const [k, v] of entries) {
    if (typeof k !== 'string' || k.length > ABOUT_CLIENT_MAX_KEY_LENGTH)
      return false;
    if (!ABOUT_CLIENT_KEY_REGEX.test(k)) return false;
    if (typeof v !== 'string' || v.length > ABOUT_CLIENT_MAX_VALUE_LENGTH)
      return false;
  }
  return true;
}

function normalizeAboutClient(value) {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'object' || Array.isArray(value)) return undefined;
  const result = {};
  const entries = Object.entries(value).slice(0, ABOUT_CLIENT_MAX_ENTRIES);
  for (const [k, v] of entries) {
    if (typeof k !== 'string' || k.length > ABOUT_CLIENT_MAX_KEY_LENGTH)
      continue;
    if (!ABOUT_CLIENT_KEY_REGEX.test(k)) continue;
    if (typeof v !== 'string') continue;
    result[k] = v.slice(0, ABOUT_CLIENT_MAX_VALUE_LENGTH);
  }
  return Object.keys(result).length ? result : undefined;
}

const FRAME_PROPS = {
  customIntegrations: {
    validate: validateCustomIntegrations,
    help: customIntegrationsValidationHelpMsg(),
  },
  customTrayButtons: {
    validate: validateCustomTrayButtons,
    help: `customTrayButtons should be a dictionary of the type ${JSON.stringify(
      customTrayButtonsType
    )}`,
  },
  url: {
    validate: (url) => typeof url === 'string',
    help: 'url should be a string',
  },
  baseUrl: {
    validate: (url) => {
      console.warn('baseUrl is deprecated and has no effect');
      return typeof url === 'string';
    },
    help: 'baseUrl should be a string',
  },
  token: {
    validate: (token) => typeof token === 'string',
    help: 'token should be a string',
    queryString: 't',
  },
  dailyConfig: {
    // only for call object mode, for now
    validate: (config, callObject) => {
      try {
        callObject.validateDailyConfig(config);
        return true;
      } catch (e) {
        console.error('Failed to validate dailyConfig', e);
      }
      return false;
    },
    help: 'Unsupported dailyConfig. Check error logs for detailed info.',
  },
  reactNativeConfig: {
    validate: validateReactNativeConfig,
    help: `reactNativeConfig should look like ${JSON.stringify(
      reactNativeConfigType
    )}, all fields optional`,
  },
  lang: {
    validate: (lang) => {
      return [
        'cs',
        'da',
        'de',
        'en-us', // Here for backwards compatibility, but not encouraged (just maps to 'en' anyway)
        'en',
        'es',
        'fi',
        'fr',
        'it',
        'jp',
        'ka',
        'nl',
        'no',
        'pl',
        'pt',
        'pt-BR',
        'ru',
        'sk',
        'sv',
        'tr',
        'user',
      ].includes(lang);
    },
    help: 'language not supported. Options are: cs, da, de, en-us, en, es, fi, fr, it, jp, ka, nl, no, pl, pt, pt-BR, ru, sk, sv, tr, user',
  },
  userName: true, // ignored if there's a token
  userData: {
    validate: (data) => {
      try {
        validateUserData(data);
        return true;
      } catch (e) {
        console.error(e);
        return false;
      }
    },
    help: 'invalid userData type provided',
  },
  startVideoOff: true,
  startAudioOff: true,
  allowLocalVideo: true,
  allowLocalAudio: true,
  activeSpeakerMode: true,
  showLeaveButton: true,
  showLocalVideo: true,
  showParticipantsBar: true,
  showFullscreenButton: true,
  showUserNameChangeUI: true,
  // style to apply to iframe in createFrame factory method
  iframeStyle: true,
  // styles passed through to video calls inside the iframe
  customLayout: true,
  cssFile: true,
  cssText: true,
  bodyClass: true,
  videoSource: {
    validate: (s, callObject) => {
      if (typeof s === 'boolean') {
        callObject._preloadCache.allowLocalVideo = s;
        return true;
      }
      let settings;
      if (s instanceof MediaStreamTrack) {
        callObject._sharedTracks.videoTrack = s;
        settings = { customTrack: DAILY_CUSTOM_TRACK };
      } else {
        delete callObject._sharedTracks.videoTrack;
        if (typeof s === 'string') {
          settings = { deviceId: s };
        } else {
          console.error(
            'videoSource must be a MediaStreamTrack, boolean, or a string'
          );
          return false;
        }
      }
      callObject._updatePreloadCacheInputSettings(
        { video: { settings } },
        false
      );
      return true;
    },
  },
  audioSource: {
    validate: (s, callObject) => {
      if (typeof s === 'boolean') {
        callObject._preloadCache.allowLocalAudio = s;
        return true;
      }
      let settings;
      if (s instanceof MediaStreamTrack) {
        callObject._sharedTracks.audioTrack = s;
        settings = { customTrack: DAILY_CUSTOM_TRACK };
      } else {
        delete callObject._sharedTracks.audioTrack;
        if (typeof s === 'string') {
          settings = { deviceId: s };
        } else {
          console.error(
            'audioSource must be a MediaStreamTrack, boolean, or a string'
          );
          return false;
        }
      }
      callObject._updatePreloadCacheInputSettings(
        { audio: { settings } },
        false
      );
      return true;
    },
  },
  subscribeToTracksAutomatically: {
    validate: (s, callObject) => {
      callObject._preloadCache.subscribeToTracksAutomatically = s;
      return true;
    },
  },
  theme: {
    validate: (o) => {
      const validColors = [
        'accent',
        'accentText',
        'background',
        'backgroundAccent',
        'baseText',
        'border',
        'mainAreaBg',
        'mainAreaBgAccent',
        'mainAreaText',
        'supportiveText',
      ];
      const containsValidColors = (colors) => {
        for (const key of Object.keys(colors)) {
          if (!validColors.includes(key)) {
            // Key is not a supported theme color
            console.error(
              `unsupported color "${key}". Valid colors: ${validColors.join(
                ', '
              )}`
            );
            return false;
          }
          if (!colors[key].match(/^#[0-9a-f]{6}|#[0-9a-f]{3}$/i)) {
            // Color is not in hex format
            console.error(
              `${key} theme color should be provided in valid hex color format. Received: "${colors[key]}"`
            );
            return false;
          }
        }
        return true;
      };
      if (
        typeof o !== 'object' ||
        !(('light' in o && 'dark' in o) || 'colors' in o)
      ) {
        // Must define either both themes or colors
        console.error(
          'Theme must contain either both "light" and "dark" properties, or "colors".',
          o
        );
        return false;
      }
      if ('light' in o && 'dark' in o) {
        if (!('colors' in o.light)) {
          console.error('Light theme is missing "colors" property.', o);
          return false;
        }
        if (!('colors' in o.dark)) {
          console.error('Dark theme is missing "colors" property.', o);
          return false;
        }
        return (
          containsValidColors(o.light.colors) &&
          containsValidColors(o.dark.colors)
        );
      }
      return containsValidColors(o.colors);
    },
    help: 'unsupported theme configuration. Check error logs for detailed info.',
  },
  layoutConfig: {
    validate: (layoutConfig) => {
      if ('grid' in layoutConfig) {
        const gridConfig = layoutConfig.grid;
        if ('maxTilesPerPage' in gridConfig) {
          if (!Number.isInteger(gridConfig.maxTilesPerPage)) {
            console.error(
              `grid.maxTilesPerPage should be an integer. You passed ${gridConfig.maxTilesPerPage}.`
            );
            return false;
          }
          if (gridConfig.maxTilesPerPage > 49) {
            console.error(
              `grid.maxTilesPerPage can't be larger than 49 without sacrificing browser performance. Please contact us at https://www.daily.co/contact to talk about your use case.`
            );
            return false;
          }
        }
        if ('minTilesPerPage' in gridConfig) {
          if (!Number.isInteger(gridConfig.minTilesPerPage)) {
            console.error(
              `grid.minTilesPerPage should be an integer. You passed ${gridConfig.minTilesPerPage}.`
            );
            return false;
          }
          if (gridConfig.minTilesPerPage < 1) {
            console.error(`grid.minTilesPerPage can't be lower than 1.`);
            return false;
          }
          if (
            'maxTilesPerPage' in gridConfig &&
            gridConfig.minTilesPerPage > gridConfig.maxTilesPerPage
          ) {
            console.error(
              `grid.minTilesPerPage can't be higher than grid.maxTilesPerPage.`
            );
            return false;
          }
        }
      }
      return true;
    },
    help: 'unsupported layoutConfig. Check error logs for detailed info.',
  },
  receiveSettings: {
    // Disallow "*" shorthand key since it's a shorthand for participants
    // currently connected *to you* (i.e. participants already in
    // participants()), which is necessarily empty at join time. Allowing this
    // key might only sow confusion: it might lead people to think it's a
    // shorthand for participants currently connected *to the room*.
    validate: (receiveSettings, callObject) => {
      const { initialReceiveBitrate, ...participantReceiveSettings } =
        receiveSettings;
      if (initialReceiveBitrate !== undefined && !callObject._callObjectMode) {
        throw new Error(
          'initialReceiveBitrate is only available in call object mode'
        );
      }
      validateInitialReceiveBitrate(initialReceiveBitrate);
      return validateReceiveSettings(participantReceiveSettings, {
        allowAllParticipantsKey: false,
      });
    },
    help: receiveSettingsValidationHelpMsg({
      allowAllParticipantsKey: false,
    }),
  },
  sendSettings: {
    validate: (sendSettings, callObject) => {
      if (validateSendSettings(sendSettings, callObject)) {
        callObject._preloadCache.sendSettings = sendSettings;
        return true;
      }
      return false;
    },
    help: 'Invalid sendSettings provided. Check error logs for detailed info.',
  },
  inputSettings: {
    validate: (settings, callObject) => {
      if (validateInputSettings(settings)) {
        if (!callObject._inputSettings) {
          callObject._inputSettings = {};
        }
        sanitizeInputSettings(
          settings,
          callObject.properties?.dailyConfig,
          callObject._sharedTracks
        );
        callObject._updatePreloadCacheInputSettings(settings, true);
        return true;
      }
      return false;
    },
    help: inputSettingsValidationHelpMsg(),
  },
  // used internally
  layout: {
    validate: (layout) =>
      layout === 'custom-v1' || layout === 'browser' || layout === 'none',
    help: 'layout may only be set to "custom-v1"',
    queryString: 'layout',
  },
  emb: {
    queryString: 'emb',
  },
  embHref: {
    queryString: 'embHref',
  },
  dailyJsVersion: {
    queryString: 'dailyJsVersion',
  },
  aboutClient: {
    validate: validateAboutClient,
    help: `aboutClient must be an object with up to ${ABOUT_CLIENT_MAX_ENTRIES} entries; keys must be strings made up of characters (a-z, 0-9, _, -) and a max length of ${ABOUT_CLIENT_MAX_KEY_LENGTH}; values must be strings with a max length of ${ABOUT_CLIENT_MAX_VALUE_LENGTH}`,
  },
  proxy: {
    queryString: 'proxy',
  },
  strictMode: true,
  allowMultipleCallInstances: true,
};

// todo: more validation?
const PARTICIPANT_PROPS = {
  styles: {
    validate: (styles) => {
      for (let k in styles) {
        if (k !== 'cam' && k !== 'screen') {
          return false;
        }
      }
      if (styles.cam) {
        for (let k in styles.cam) {
          if (k !== 'div' && k !== 'video') {
            return false;
          }
        }
      }
      if (styles.screen) {
        for (let k in styles.screen) {
          if (k !== 'div' && k !== 'video') {
            return false;
          }
        }
      }
      return true;
    },
    help:
      'styles format should be a subset of: ' +
      '{ cam: {div: {}, video: {}}, screen: {div: {}, video: {}} }',
  },
  setSubscribedTracks: {
    validate: (subs, callObject) => {
      if (callObject._preloadCache.subscribeToTracksAutomatically) {
        return false;
      }
      const validPrimitiveValues = [true, false, 'staged'];
      if (
        validPrimitiveValues.includes(subs) ||
        (!isReactNative() && subs === 'avatar')
      ) {
        return true;
      }
      const knownTracks = [
        'audio',
        'video',
        'screenAudio',
        'screenVideo',
        'rmpAudio',
        'rmpVideo',
      ];
      const validateTrackSubs = (subs, custom = false) => {
        for (const s in subs) {
          if (s === 'custom') {
            const containsValidValue = validPrimitiveValues.includes(subs[s]);
            if (!containsValidValue && !validateTrackSubs(subs[s], true)) {
              return false;
            }
          } else {
            const isUnexpectedTrackType = !custom && !knownTracks.includes(s);
            const isUnexpectedValue = !validPrimitiveValues.includes(subs[s]);
            if (isUnexpectedTrackType || isUnexpectedValue) {
              return false;
            }
          }
        }
        return true;
      };
      return validateTrackSubs(subs);
    },
    help:
      'setSubscribedTracks cannot be used when setSubscribeToTracksAutomatically is enabled, and should be of the form: ' +
      `true${
        !isReactNative() ? " | 'avatar'" : ''
      } | false | 'staged' | { [audio: true|false|'staged'], [video: true|false|'staged'], [screenAudio: true|false|'staged'], [screenVideo: true|false|'staged'] }`,
  },
  setAudio: true,
  setVideo: true,
  setScreenShare: {
    validate: (setScreenShare) => {
      return setScreenShare === false;
    },
    help: "setScreenShare must be false, as it's only meant for stopping remote participants' screen shares",
  },
  eject: true,
  updatePermissions: {
    validate: (permissionsUpdate) => {
      // Note: this validation logic should probably be moved into
      // Permissions.js, which should then be used by this file. It'd be a first
      // for us to depend on a file outside daily-js, though.
      for (const [permissionName, permission] of Object.entries(
        permissionsUpdate
      )) {
        switch (permissionName) {
          case 'hasPresence':
            if (typeof permission !== 'boolean') {
              return false;
            }
            break;
          case 'canSend':
            if (
              permission instanceof Set ||
              permission instanceof Array ||
              Array.isArray(permission)
            ) {
              const knownMediaTypes = [
                'video',
                'audio',
                'screenVideo',
                'screenAudio',
                'customVideo',
                'customAudio',
              ];
              for (const mediaType of permission) {
                if (!knownMediaTypes.includes(mediaType)) {
                  return false;
                }
              }
            } else if (typeof permission !== 'boolean') {
              return false;
            }
            // convert Array to Set if needed
            if (permission instanceof Array || Array.isArray(permission)) {
              permissionsUpdate['canSend'] = new Set(permission);
            }
            break;
          case 'canReceive': {
            // Question: why can't we just do Permisison.validateJSONObject() on the whole
            // permissionsUpdate?
            // Answer: because for historical reasons we support passing Sets for canSend and
            // canAdmin; Sets don't appear in JSON objects.
            // Note: we could have had users pass in CanReceivePermissions objects rather than JSON
            // objects but that would be wordier/less ergonomic.
            const [isValid, invalidityReason] =
              CanReceivePermission.validateJSONObject(permission);
            if (!isValid) {
              // canReceive is complicated enough to benefit from a more specific error than can be
              // provided by the general `help` message shown when updatePermissions is determined
              // to be invalid
              console.error(invalidityReason);
              return false;
            }
            break;
          }
          case 'canAdmin':
            if (
              permission instanceof Set ||
              permission instanceof Array ||
              Array.isArray(permission)
            ) {
              const knownAdminTypes = [
                'participants',
                'streaming',
                'transcription',
              ];
              for (const adminType of permission) {
                if (!knownAdminTypes.includes(adminType)) {
                  return false;
                }
              }
            } else if (typeof permission !== 'boolean') {
              return false;
            }
            // convert Array to Set if needed
            if (permission instanceof Array || Array.isArray(permission)) {
              permissionsUpdate['canAdmin'] = new Set(permission);
            }
            break;
          default:
            return false;
        }
      }
      return true;
    },
    help:
      'updatePermissions can take hasPresence, canSend, canReceive, and canAdmin permissions. ' +
      'hasPresence must be a boolean. ' +
      'canSend can be a boolean or an Array or Set of media types (video, audio, screenVideo, screenAudio, customVideo, customAudio). ' +
      'canReceive must be an object specifying base, byUserId, and/or byParticipantId fields (see documentation for more details). ' +
      'canAdmin can be a boolean or an Array or Set of admin types (participants, streaming, transcription).',
  },
};

//
//
//

function maybeCreatePromiseAnyPolyfill() {
  // Support to Promise.any has only been introduced on RN 0.70.6
  // https://github.com/facebook/react-native/releases/tag/v0.70.6
  // It's also not supported before Chrome 85, Firefox 79, and Safari 14
  // As spec: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any
  // The Promise.any() static method takes an iterable of promises as input and returns a single Promise.
  // This returned promise fulfills when any of the input's promises fulfills, with this first fulfillment value.
  // It rejects when all of the input's promises reject (including when an empty iterable is passed)
  if (!Promise.any) {
    Promise.any = async (promises) => {
      return new Promise((resolve, reject) => {
        let errors = [];
        promises.forEach((promise) =>
          Promise.resolve(promise)
            .then((value) => {
              resolve(value);
            })
            .catch((error) => {
              errors.push(error);
              if (errors.length === promises.length) {
                reject(errors);
              }
            })
        );
      });
    };
  }
}

maybeCreatePromiseAnyPolyfill();

export default class DailyIframe extends EventEmitter {
  //
  // static methods
  //

  static supportedBrowser() {
    if (isReactNative()) {
      return {
        supported: true,
        mobile: true,
        name: 'React Native',
        version: null,
        supportsScreenShare: true,
        supportsSfu: true,
        supportsVideoProcessing: false,
        supportsAudioProcessing: false,
      };
    }
    const browser = Bowser.getParser(getUserAgent());
    return {
      supported: !!browserVideoSupported_p(),
      mobile: browser.getPlatformType() === 'mobile',
      name: browser.getBrowserName(),
      version: browser.getBrowserVersion(),
      supportsFullscreen: !!isFullscreenSupported(),
      supportsScreenShare: !!isScreenSharingSupported(),
      supportsSfu: !!browserVideoSupported_p(),
      // Note: isVideoProcessingSupported() reports video processing support for
      // the new default processor (Banuba), which is wider than for the old
      // processor, which can still be configured via useLegacyVideoProcessor
      supportsVideoProcessing: isVideoProcessingSupported(),
      supportsAudioProcessing: isAudioProcessingSupported(),
    };
  }

  static version() {
    return __dailyJsVersion__;
  }

  //
  // constructors
  //

  static createCallObject(properties = {}) {
    properties.layout = 'none';
    return new DailyIframe(null, properties);
  }

  static wrap(iframeish, properties = {}) {
    methodNotSupportedInReactNative();
    if (
      !iframeish ||
      !iframeish.contentWindow ||
      'string' !== typeof iframeish.src
    ) {
      throw new Error('DailyIframe::Wrap needs an iframe-like first argument');
    }
    if (!properties.layout) {
      if (properties.customLayout) {
        properties.layout = 'custom-v1';
      } else {
        properties.layout = 'browser';
      }
    }
    return new DailyIframe(iframeish, properties);
  }

  static createFrame(arg1, arg2) {
    methodNotSupportedInReactNative();
    let parentEl, properties;
    if (arg1 && arg2) {
      parentEl = arg1;
      properties = arg2;
    } else if (arg1 && arg1.append) {
      parentEl = arg1;
      properties = {};
    } else {
      parentEl = document.body;
      properties = arg1 || {};
    }
    let iframeStyle = properties.iframeStyle;
    if (!iframeStyle) {
      if (parentEl === document.body) {
        iframeStyle = {
          position: 'fixed',
          border: '1px solid black',
          backgroundColor: 'white',
          width: '375px',
          height: '450px',
          right: '1em',
          bottom: '1em',
        };
      } else {
        iframeStyle = {
          border: 0,
          width: '100%',
          height: '100%',
        };
      }
    }

    let iframeEl = document.createElement('iframe');
    // special-case for old Electron for Figma
    if (window.navigator && window.navigator.userAgent.match(/Chrome\/61\./)) {
      iframeEl.allow = 'microphone, camera';
    } else {
      iframeEl.allow =
        'microphone; camera; autoplay; display-capture; screen-wake-lock; compute-pressure;';
    }
    iframeEl.style.visibility = 'hidden';
    parentEl.appendChild(iframeEl);
    iframeEl.style.visibility = null;
    Object.keys(iframeStyle).forEach(
      (k) => (iframeEl.style[k] = iframeStyle[k])
    );
    if (!properties.layout) {
      if (properties.customLayout) {
        properties.layout = 'custom-v1';
      } else {
        properties.layout = 'browser';
      }
    }
    try {
      let callFrame = new DailyIframe(iframeEl, properties);
      return callFrame;
    } catch (e) {
      // something when wrong while constructing the object. so let's clean
      // up by removing ourselves from the page, then rethrow the error.
      parentEl.removeChild(iframeEl);
      throw e;
    }
  }

  static createTransparentFrame(properties = {}) {
    methodNotSupportedInReactNative();
    let iframeEl = document.createElement('iframe');
    iframeEl.allow = 'microphone; camera; autoplay';
    iframeEl.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      border: 0;
      pointer-events: none;
    `;
    document.body.appendChild(iframeEl);
    if (!properties.layout) {
      properties.layout = 'custom-v1';
    }
    return DailyIframe.wrap(iframeEl, properties);
  }

  static getCallInstance(callClientId = undefined) {
    if (callClientId) return _callInstances[callClientId];
    // if an id is not provided, return the first one.
    // in a single call instance application there should
    // only ever be one and if there are somehow more than
    // one (strict mode is off) then we assume the first
    // one is still the primary.
    return Object.values(_callInstances)[0];
  }

  constructor(iframeish, properties = {}) {
    super();

    if (!browserVideoSupported_p() && !isReactNative()) {
      // WebRTC not supported or suppressed
      throw new Error('WebRTC not supported or suppressed');
    }

    this.strictMode =
      typeof properties.strictMode !== 'undefined'
        ? properties.strictMode
        : true;
    this.allowMultipleCallInstances =
      properties.allowMultipleCallInstances ?? false;
    if (Object.keys(_callInstances).length) {
      // it will be good to continue to log when multiple call instances are
      // in use :)
      this._logDuplicateInstanceAttempt();
      if (!this.allowMultipleCallInstances) {
        if (this.strictMode) {
          throw new Error('Duplicate DailyIframe instances are not allowed');
        } else {
          console.warn(
            'Using strictMode: false to allow multiple call ' +
              'instances is now deprecated. Set `allowMultipleCallInstances: true`'
          );
        }
      }
    }

    // initialize globals if this is the first call instance ever on this window
    if (!window._daily) {
      window._daily = { pendings: [], instances: {} };
    }

    // This ID is used internally to coordinate communication between this
    // Daily instance and the call machine.
    this.callClientId = randomStringId();
    _addCallInstance(this);
    window._daily.instances[this.callClientId] = {};

    // This is how we share tracks across the "wire" to the call bundle since
    // tracks can't be JSONified for postMessage.
    this._sharedTracks = {};
    window._daily.instances[this.callClientId].tracks = this._sharedTracks;

    properties.dailyJsVersion = DailyIframe.version();
    if (properties.aboutClient !== undefined) {
      properties.aboutClient = normalizeAboutClient(properties.aboutClient);
    }
    this._iframe = iframeish;
    this._callObjectMode = properties.layout === 'none' && !this._iframe;
    this._preloadCache = initializePreloadCache();

    if (properties.showLocalVideo !== undefined) {
      if (this._callObjectMode) {
        console.error('showLocalVideo is not available in call object mode');
      } else {
        this._showLocalVideo = !!properties.showLocalVideo;
      }
    } else {
      this._showLocalVideo = true;
    }

    if (properties.showParticipantsBar !== undefined) {
      if (this._callObjectMode) {
        console.error(
          'showParticipantsBar is not available in call object mode'
        );
      } else {
        this._showParticipantsBar = !!properties.showParticipantsBar;
      }
    } else {
      this._showParticipantsBar = true;
    }

    if (properties.customIntegrations !== undefined) {
      if (this._callObjectMode) {
        console.error(
          'customIntegrations is not available in call object mode'
        );
      } else {
        this._customIntegrations = properties.customIntegrations;
      }
    } else {
      this._customIntegrations = {};
    }

    if (properties.customTrayButtons !== undefined) {
      if (this._callObjectMode) {
        console.error('customTrayButtons is not available in call object mode');
      } else {
        this._customTrayButtons = properties.customTrayButtons;
      }
    } else {
      this._customTrayButtons = {};
    }

    if (properties.activeSpeakerMode !== undefined) {
      if (this._callObjectMode) {
        console.error('activeSpeakerMode is not available in call object mode');
      } else {
        this._activeSpeakerMode = !!properties.activeSpeakerMode;
      }
    } else {
      this._activeSpeakerMode = false;
    }

    if (properties.receiveSettings) {
      if (this._callObjectMode) {
        // initialReceiveBitrate only applies when joining, it isn't part of
        // the receive settings getReceiveSettings() returns
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { initialReceiveBitrate, ...receiveSettings } =
          properties.receiveSettings;
        this._receiveSettings = receiveSettings;
      } else {
        console.error('receiveSettings is only available in call object mode');
      }
    } else {
      // Here we avoid falling back to defaults, instead letting the call
      // machine decide on defaults when its loaded and telling us about them
      // via a DAILY_EVENT_RECEIVE_SETTINGS_UPDATED event. This will make it
      // easier to update defaults in the future, eliminating the worry of
      // daily-js getting out of sync with the call machine.
      this._receiveSettings = {};
    }

    this.validateProperties(properties);
    this.properties = { ...properties };
    if (this.properties.aboutClient !== undefined) {
      this.properties.aboutClient = normalizeAboutClient(
        this.properties.aboutClient
      );
    }
    if (!this._inputSettings) {
      this._inputSettings = {};
    }

    this._callObjectLoader = this._callObjectMode
      ? new CallObjectLoader(this.callClientId)
      : null;
    this._callState = DAILY_STATE_NEW; // only update via updateIsPreparingToJoin() or _updateCallState()
    this._isPreparingToJoin = false; // only update via _updateCallState()
    this._accessState = { access: DAILY_ACCESS_UNKNOWN };
    this._meetingSessionSummary = {};
    this._finalSummaryOfPrevSession = {};
    this._meetingSessionState = maybeStripDataFromMeetingSessionState(
      DEFAULT_SESSION_STATE,
      this._callObjectMode
    );
    this._nativeInCallAudioMode = NATIVE_AUDIO_MODE_VIDEO_CALL;
    this._participants = {};
    this._isScreenSharing = false;
    this._participantCounts = EMPTY_PARTICIPANT_COUNTS;
    this._rmpPlayerState = {};
    this._waitingParticipants = {};
    this._network = {
      threshold: 'good',
      quality: 100,
      networkState: 'unknown',
      stats: {},
    };
    this._activeSpeaker = {};
    this._localAudioLevel = 0;
    this._isLocalAudioLevelObserverRunning = false;
    this._remoteParticipantsAudioLevel = {};
    this._isRemoteParticipantsAudioLevelObserverRunning = false;
    this._maxAppMessageSize = MAX_APP_MSG_SIZE;

    this._messageChannel = isReactNative()
      ? new ReactNativeMessageChannel()
      : new WebMessageChannel();

    // fullscreen event listener
    if (this._iframe) {
      if (this._iframe.requestFullscreen) {
        // chrome (not safari)
        this._iframe.addEventListener('fullscreenchange', () => {
          if (document.fullscreenElement === this._iframe) {
            this.emitDailyJSEvent({ action: DAILY_EVENT_FULLSCREEN });
            this.sendMessageToCallMachine({ action: DAILY_EVENT_FULLSCREEN });
          } else {
            this.emitDailyJSEvent({ action: DAILY_EVENT_EXIT_FULLSCREEN });
            this.sendMessageToCallMachine({
              action: DAILY_EVENT_EXIT_FULLSCREEN,
            });
          }
        });
      } else if (this._iframe.webkitRequestFullscreen) {
        // safari
        this._iframe.addEventListener('webkitfullscreenchange', () => {
          if (document.webkitFullscreenElement === this._iframe) {
            this.emitDailyJSEvent({ action: DAILY_EVENT_FULLSCREEN });
            this.sendMessageToCallMachine({ action: DAILY_EVENT_FULLSCREEN });
          } else {
            this.emitDailyJSEvent({ action: DAILY_EVENT_EXIT_FULLSCREEN });
            this.sendMessageToCallMachine({
              action: DAILY_EVENT_EXIT_FULLSCREEN,
            });
          }
        });
      }
    }

    // add native event listeners
    if (isReactNative()) {
      const nativeUtils = this.nativeUtils();
      if (
        !(
          nativeUtils.addAudioFocusChangeListener &&
          nativeUtils.removeAudioFocusChangeListener &&
          nativeUtils.addAppStateChangeListener &&
          nativeUtils.removeAppStateChangeListener &&
          nativeUtils.addSystemScreenCaptureStopListener &&
          nativeUtils.removeSystemScreenCaptureStopListener
        )
      ) {
        console.warn(
          'expected (add|remove)(AudioFocusChange|AppActiveStateChange|SystemScreenCaptureStop)Listener to be available in React Native'
        );
      }
      // audio focus event, used for auto-muting mic (on android)
      this._hasNativeAudioFocus = true;
      nativeUtils.addAudioFocusChangeListener(
        this.handleNativeAudioFocusChange
      );
      // app active state event, used for auto-muting cam
      nativeUtils.addAppStateChangeListener(this.handleNativeAppStateChange);
      // system screen capture stop event, used for syncing system screen share
      // stop (on iOS)
      nativeUtils.addSystemScreenCaptureStopListener(
        this.handleNativeSystemScreenCaptureStop
      );
    }

    // start available device change listener in call object mode (including RN).
    // note: in iframe mode, Prebuilt's internal call object will handle this,
    // and the events it sends will propagate up appropriately.
    if (this._callObjectMode) {
      this.startListeningForDeviceChanges();
    }

    this._messageChannel.addListenerForMessagesFromCallMachine(
      this.handleMessageFromCallMachine,
      this.callClientId,
      this
    );
  }

  //
  // instance methods
  //

  async destroy() {
    try {
      await this.leave();
    } catch (e) {
      // no-op
    }

    let iframe = this._iframe;
    if (iframe) {
      let parent = iframe.parentElement;
      if (parent) {
        parent.removeChild(iframe);
      }
    }
    this._messageChannel.removeListener(this.handleMessageFromCallMachine);

    // tear down native event listeners
    if (isReactNative()) {
      const nativeUtils = this.nativeUtils();
      nativeUtils.removeAudioFocusChangeListener(
        this.handleNativeAudioFocusChange
      );
      nativeUtils.removeAppStateChangeListener(this.handleNativeAppStateChange);
      nativeUtils.removeSystemScreenCaptureStopListener(
        this.handleNativeSystemScreenCaptureStop
      );
    }

    // tear down available device change listener
    if (this._callObjectMode) {
      this.stopListeningForDeviceChanges();
    }

    this.resetMeetingDependentVars();

    this._destroyed = true;
    // fire call-instance-destroyed event here
    this.emitDailyJSEvent({ action: 'call-instance-destroyed' });

    delete _callInstances[this.callClientId];
    window?._daily?.instances &&
      delete window._daily.instances[this.callClientId];
    if (this.strictMode) {
      // we set this to undefined in strictMode so that all calls to
      // the underlying channel's sendMessageToCallMachine will fail
      this.callClientId = undefined;
    }
  }

  isDestroyed() {
    return !!this._destroyed;
  }

  loadCss({ bodyClass, cssFile, cssText }) {
    methodNotSupportedInReactNative();
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_LOAD_CSS,
      cssFile: this.absoluteUrl(cssFile),
      bodyClass,
      cssText,
    });
    return this;
  }

  iframe() {
    methodNotSupportedInReactNative();
    return this._iframe;
  }

  meetingState() {
    // TODO: This function will be deprecated and renamed to callState()
    //       for better consistency in naming
    return this._callState;
  }

  accessState() {
    methodOnlySupportedInCallObject(this._callObjectMode, 'accessState()');
    return this._accessState;
  }

  participants() {
    return this._participants;
  }

  participantCounts() {
    return this._participantCounts;
  }

  waitingParticipants() {
    methodOnlySupportedInCallObject(
      this._callObjectMode,
      'waitingParticipants()'
    );
    return this._waitingParticipants;
  }

  validateParticipantProperties(sessionId, properties) {
    for (var prop in properties) {
      if (!PARTICIPANT_PROPS[prop]) {
        throw new Error(`unrecognized updateParticipant property ${prop}`);
      }
      if (PARTICIPANT_PROPS[prop].validate) {
        if (
          !PARTICIPANT_PROPS[prop].validate(
            properties[prop],
            this,
            this._participants[sessionId]
          )
        ) {
          throw new Error(PARTICIPANT_PROPS[prop].help);
        }
      }
    }
  }

  updateParticipant(sessionId, properties) {
    if (
      this._participants.local &&
      this._participants.local.session_id === sessionId
    ) {
      sessionId = 'local';
    }
    if (sessionId && properties) {
      this.validateParticipantProperties(sessionId, properties);
      this.sendMessageToCallMachine({
        action: DAILY_METHOD_UPDATE_PARTICIPANT,
        id: sessionId,
        properties,
      });
    }
    return this;
  }

  updateParticipants(properties) {
    const localId =
      this._participants.local && this._participants.local.session_id;
    for (var sessionId in properties) {
      if (sessionId === localId) {
        sessionId = 'local';
      }
      if (sessionId && properties[sessionId]) {
        this.validateParticipantProperties(sessionId, properties[sessionId]);
      }
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_UPDATE_PARTICIPANTS,
      participants: properties,
    });
    return this;
  }

  async updateWaitingParticipant(id = '', updates = {}) {
    // Validate mode.
    methodOnlySupportedInCallObject(
      this._callObjectMode,
      'updateWaitingParticipant()'
    );

    // Validate meeting state: only allowed once you've joined.
    methodOnlySupportedAfterJoin(this._callState, 'updateWaitingParticipant()');

    // Validate argument presence.
    if (!(typeof id === 'string' && typeof updates === 'object')) {
      throw new Error(
        'updateWaitingParticipant() must take an id string and a updates object'
      );
    }

    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        }

        if (!msg.id) {
          reject(new Error('unknown error in updateWaitingParticipant()'));
        }

        resolve({ id: msg.id });
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_UPDATE_WAITING_PARTICIPANT,
          id,
          updates,
        },
        k
      );
    });
  }

  async updateWaitingParticipants(updatesById = {}) {
    // Validate mode.
    methodOnlySupportedInCallObject(
      this._callObjectMode,
      'updateWaitingParticipants()'
    );

    // Validate meeting state: only allowed once you've joined.
    methodOnlySupportedAfterJoin(
      this._callState,
      'updateWaitingParticipants()'
    );

    // Validate argument presence.
    if (typeof updatesById !== 'object') {
      throw new Error(
        'updateWaitingParticipants() must take a mapping between ids and update objects'
      );
    }

    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        }

        if (!msg.ids) {
          reject(new Error('unknown error in updateWaitingParticipants()'));
        }

        resolve({ ids: msg.ids });
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_UPDATE_WAITING_PARTICIPANTS,
          updatesById,
        },
        k
      );
    });
  }

  async requestAccess({
    access = { level: DAILY_ACCESS_LEVEL_FULL },
    name = '',
  } = {}) {
    // Validate mode.
    methodOnlySupportedInCallObject(this._callObjectMode, 'requestAccess()');

    // Validate call state: access requesting is only allowed once you've
    // joined.
    methodOnlySupportedAfterJoin(this._callState, 'requestAccess()');

    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        }

        if (!msg.access) {
          reject(new Error('unknown error in requestAccess()'));
        }

        resolve({ access: msg.access, granted: msg.granted });
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_REQUEST_ACCESS,
          access,
          name,
        },
        k
      );
    });
  }

  localAudio() {
    if (this._participants.local) {
      return !['blocked', 'off'].includes(
        this._participants.local.tracks.audio.state
      );
    }
    return null;
  }

  localVideo() {
    if (this._participants.local) {
      return !['blocked', 'off'].includes(
        this._participants.local.tracks.video.state
      );
    }
    return null;
  }

  setLocalAudio(bool, options = {}) {
    if ('forceDiscardTrack' in options) {
      if (isReactNative()) {
        console.warn(
          'forceDiscardTrack option not supported in React Native; ignoring'
        );
        options = {};
      } else if (bool) {
        console.warn(
          'forceDiscardTrack option only supported when calling setLocalAudio(false); ignoring'
        );
        options = {};
      }
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_LOCAL_AUDIO,
      state: bool,
      options,
    });
    return this;
  }

  localScreenAudio() {
    if (this._participants.local) {
      return !['blocked', 'off'].includes(
        this._participants.local.tracks.screenAudio.state
      );
    }
    return null;
  }

  localScreenVideo() {
    if (this._participants.local) {
      return !['blocked', 'off'].includes(
        this._participants.local.tracks.screenVideo.state
      );
    }
    return null;
  }

  updateScreenShare(screenShareOptions) {
    if (!this._isScreenSharing) {
      console.warn(
        `There is no screen share in progress. Try calling startScreenShare first.`
      );
      return;
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_UPDATE_SCREENSHARE,
      options: screenShareOptions,
    });
    return this;
  }

  setLocalVideo(bool, options = {}) {
    if ('discardTrack' in options) {
      if (isReactNative()) {
        console.warn(
          'discardTrack option not supported in React Native; ignoring'
        );
        options = {};
      } else if (bool) {
        console.warn(
          'discardTrack option only supported when calling setLocalVideo(false); ignoring'
        );
        options = {};
      }
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_LOCAL_VIDEO,
      state: bool,
      options,
    });
    return this;
  }

  _setAllowLocalAudio(bool) {
    this._preloadCache.allowLocalAudio = bool;

    if (!this._callMachineInitialized) return;
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_ALLOW_LOCAL_AUDIO,
      state: bool,
    });
    return this;
  }

  _setAllowLocalVideo(bool) {
    this._preloadCache.allowLocalVideo = bool;

    if (!this._callMachineInitialized) return;
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_ALLOW_LOCAL_VIDEO,
      state: bool,
    });
    return this;
  }

  // NOTE: "base" receive settings will not appear until the call machine bundle
  // is initialized (e.g. after a call to join()).
  // Listen for the receive-settings-updated to be notified when those come in.
  async getReceiveSettings(id, { showInheritedValues = false } = {}) {
    // Validate mode.
    methodOnlySupportedInCallObject(
      this._callObjectMode,
      'getReceiveSettings()'
    );

    if (!this._callMachineInitialized) return this._receiveSettings;

    // This method can be called in two main ways:
    // - it can get receive settings for a specific participant (or "base")
    // - it can get *all* receive settings
    switch (typeof id) {
      // Case: getting receive settings for a single participant
      case 'string':
        // Ask call machine to get receive settings for the participant.
        // Centralizing this nontrivial fetching logic in the call machine,
        // rather than attempting to duplicate it here, avoids the problem of
        // daily-js and the call machine getting out of sync.
        return new Promise((resolve) => {
          const k = (msg) => {
            resolve(msg.receiveSettings);
          };
          this.sendMessageToCallMachine(
            {
              action: DAILY_METHOD_GET_SINGLE_PARTICIPANT_RECEIVE_SETTINGS,
              id,
              showInheritedValues,
            },
            k
          );
        });
      // Case: getting all receive settings
      case 'undefined':
        return this._receiveSettings;
      default:
        throw new Error(
          'first argument to getReceiveSettings() must be a participant id (or "base"), or there should be no arguments'
        );
    }
  }

  async updateReceiveSettings(receiveSettings) {
    // Validate mode.
    methodOnlySupportedInCallObject(
      this._callObjectMode,
      'updateReceiveSettings()'
    );

    // Validate receive settings.
    if (receiveSettings?.initialReceiveBitrate !== undefined) {
      throw new Error(
        'initialReceiveBitrate can only be set in the receiveSettings config property, when joining'
      );
    }
    if (
      !validateReceiveSettings(receiveSettings, {
        allowAllParticipantsKey: true,
      })
    ) {
      throw new Error(
        receiveSettingsValidationHelpMsg({ allowAllParticipantsKey: true })
      );
    }

    // Validate that call machine is joined.
    // (We need the Redux state to be set up first; technically, we could
    // proceed if we've either join()ed *or* preAuth()ed *or* startCamera()ed
    // but since there's an easy alternative way to specify initial receive
    // settings until join(), for simplicity let's just require that we be
    // joined).
    methodOnlySupportedAfterJoin(
      this._callState,
      'updateReceiveSettings()',
      'To specify receive settings earlier, use the receiveSettings config property.'
    );

    // Ask call machine to update receive settings, then await callback.
    return new Promise((resolve) => {
      const k = (msg) => {
        resolve({ receiveSettings: msg.receiveSettings });
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_UPDATE_RECEIVE_SETTINGS,
          receiveSettings,
        },
        k
      );
    });
  }

  // Helper for getting input settings ready to present to the user via the
  // daily-js API (`getInputSettings()` or the `input-settings-updated` event).
  //
  // Strips any 'none' processor settings that are there by default and not by
  // explicit user choice.
  // TODO: whether or not we strip default settings should eventually be
  // controllable by a `showDefaultValues` argument to `getInputSettings()`,
  // just like the `showInheritedValues` argument to `getReceiveSettings()`.
  // The `input-settings-updated` payload should probably align with what
  // `getInputSettings()` will do by default (`showDefaultValues = false`).
  //
  // Returns a new object, being careful not to mess with the one passed in
  // (this is important for handling the `input-settings-updated` event)
  _prepInputSettingsForSharing(inputSettings, toUser) {
    if (!inputSettings) {
      return;
    }

    const strippedInputSettings = {};

    if (inputSettings.audio) {
      // don't include settings if there aren't any
      if (inputSettings.audio.settings) {
        // {} means something when sending to the call-machine
        if (Object.keys(inputSettings.audio.settings).length || !toUser) {
          strippedInputSettings.audio = {
            settings: { ...inputSettings.audio.settings },
          };
        }
      }
      if (toUser && strippedInputSettings.audio?.settings?.customTrack) {
        strippedInputSettings.audio.settings = {
          customTrack: this._sharedTracks.audioTrack,
        };
      }
      const shouldStripProcessor =
        inputSettings.audio.processor?.type === 'none' &&
        inputSettings.audio.processor?._isDefaultWhenNone;
      if (inputSettings.audio.processor && !shouldStripProcessor) {
        const audioProcessor = { ...inputSettings.audio.processor };
        delete audioProcessor._isDefaultWhenNone;
        strippedInputSettings.audio = {
          ...strippedInputSettings.audio,
          processor: audioProcessor,
        };
      }
    }

    if (inputSettings.video) {
      // don't include settings if there aren't any
      if (inputSettings.video.settings) {
        // {} means something when sending to the call-machine
        if (Object.keys(inputSettings.video.settings).length || !toUser) {
          strippedInputSettings.video = {
            settings: { ...inputSettings.video.settings },
          };
        }
      }
      if (toUser && strippedInputSettings.video?.settings?.customTrack) {
        strippedInputSettings.video.settings = {
          customTrack: this._sharedTracks.videoTrack,
        };
      }
      const shouldStripProcessor =
        inputSettings.video.processor?.type === 'none' &&
        inputSettings.video.processor?._isDefaultWhenNone;
      if (inputSettings.video.processor && !shouldStripProcessor) {
        const videoProcessor = { ...inputSettings.video.processor };
        delete videoProcessor._isDefaultWhenNone;
        strippedInputSettings.video = {
          ...strippedInputSettings.video,
          processor: videoProcessor,
        };
      }
    }

    return strippedInputSettings;
  }

  // Input Settings Getter
  // { video: { processor }, audio: { processor } }
  // In the future:
  // { video: {...}, audio: {...}, screenVideo: {...}, screenAudio: {...} }
  getInputSettings() {
    methodNotSupportedInReactNative();
    return new Promise((resolve) => {
      resolve(this._getInputSettings());
    });
  }

  // Synchronus function to get input settings.
  // `getInputSettings()` is just an async wrapper around this.
  // TODO: `getInputSettings()` is only async for legacy reasons. Someday this
  // synchronous method could be promoted and replace `getInputSettings()`.
  _getInputSettings() {
    const defaultSettings = {
      processor: { type: 'none', _isDefaultWhenNone: true },
    };

    // Get settings
    let videoSettings, audioSettings;

    if (!this._inputSettings) {
      // use preload cache input settings
      videoSettings =
        this._preloadCache?.inputSettings?.video || defaultSettings;
      audioSettings =
        this._preloadCache?.inputSettings?.audio || defaultSettings;
    } else {
      // use call-machine-provided input settings
      videoSettings = this._inputSettings?.video || defaultSettings;
      audioSettings = this._inputSettings?.audio || defaultSettings;
    }

    // Return settings
    let inputSettings = { audio: audioSettings, video: videoSettings };
    return this._prepInputSettingsForSharing(inputSettings, true);
  }

  _updatePreloadCacheInputSettings(settingsUpdate, overrideDeviceSettings) {
    const initialSettings = this._inputSettings || {};
    let newSettings = {};
    if (settingsUpdate.video) {
      newSettings.video = {};
      if (settingsUpdate.video.settings) {
        newSettings.video.settings = {};
        if (
          overrideDeviceSettings ||
          settingsUpdate.video.settings.customTrack ||
          !initialSettings.video?.settings
        ) {
          newSettings.video.settings = settingsUpdate.video.settings;
        } else {
          newSettings.video.settings = {
            ...initialSettings.video.settings,
            ...settingsUpdate.video.settings,
          };
        }
        if (!Object.keys(newSettings.video.settings).length) {
          delete newSettings.video.settings;
        }
      } else if (initialSettings.video?.settings) {
        newSettings.video.settings = initialSettings.video.settings;
      }
      if (settingsUpdate.video.processor) {
        newSettings.video.processor = settingsUpdate.video.processor;
      } else if (initialSettings.video?.processor) {
        newSettings.video.processor = initialSettings.video.processor;
      }
    } else if (initialSettings.video) {
      newSettings.video = initialSettings.video;
    }
    if (settingsUpdate.audio) {
      newSettings.audio = {};
      if (settingsUpdate.audio.settings) {
        newSettings.audio.settings = {};
        if (
          overrideDeviceSettings ||
          settingsUpdate.audio.settings.customTrack ||
          !initialSettings.audio?.settings
        ) {
          newSettings.audio.settings = settingsUpdate.audio.settings;
        } else {
          newSettings.audio.settings = {
            ...initialSettings.audio.settings,
            ...settingsUpdate.audio.settings,
          };
        }
        if (!Object.keys(newSettings.audio.settings).length) {
          delete newSettings.audio.settings;
        }
      } else if (initialSettings.audio?.settings) {
        newSettings.audio.settings = initialSettings.audio.settings;
      }
      if (settingsUpdate.audio.processor) {
        newSettings.audio.processor = settingsUpdate.audio.processor;
      } else if (initialSettings.audio?.processor) {
        newSettings.audio.processor = initialSettings.audio.processor;
      }
    } else if (initialSettings.audio) {
      newSettings.audio = initialSettings.audio;
    }
    this._maybeUpdateInputSettings(newSettings);
  }

  _devicesFromInputSettings(inputSettings) {
    let camera = inputSettings?.video?.settings?.deviceId || null;
    let mic = inputSettings?.audio?.settings?.deviceId || null;
    let speaker = this._preloadCache.outputDeviceId || null;
    return {
      camera: camera ? { deviceId: camera } : {},
      mic: mic ? { deviceId: mic } : {},
      speaker: speaker ? { deviceId: speaker } : {},
    };
  }

  async updateInputSettings(inputSettings) {
    methodNotSupportedInReactNative();
    if (!validateInputSettings(inputSettings)) {
      console.error(inputSettingsValidationHelpMsg());
      return Promise.reject(inputSettingsValidationHelpMsg());
    }
    // if input settings are empty, no-op right away
    if (!(inputSettings.video || inputSettings.audio)) {
      return this._getInputSettings();
    }

    sanitizeInputSettings(
      inputSettings,
      this.properties.dailyConfig,
      this._sharedTracks
    );

    // if we're in callObject mode and not initialized yet, don't do anything
    if (this._callObjectMode && !this._callMachineInitialized) {
      this._updatePreloadCacheInputSettings(inputSettings, true);
      return this._getInputSettings();
    }

    // Ask call machine to update input settings, then await callback.
    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          if (msg.returnPreloadCache) {
            this._updatePreloadCacheInputSettings(inputSettings, true);
            resolve(this._getInputSettings());
            return;
          }
          this._maybeUpdateInputSettings(msg.inputSettings);
          resolve(this._prepInputSettingsForSharing(msg.inputSettings, true));
        }
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_UPDATE_INPUT_SETTINGS,
          inputSettings,
        },
        k
      );
    });
  }

  setBandwidth({ kbs, trackConstraints }) {
    methodNotSupportedInReactNative();
    if (!this._callMachineInitialized) return;

    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_BANDWIDTH,
      kbs,
      trackConstraints,
    });
    return this;
  }

  getDailyLang() {
    methodNotSupportedInReactNative();
    if (!this._callMachineInitialized) return;
    return new Promise((resolve) => {
      const k = (msg) => {
        delete msg.action;
        delete msg.callbackStamp;
        resolve(msg);
      };
      this.sendMessageToCallMachine({ action: DAILY_METHOD_GET_LANG }, k);
    });
  }

  setDailyLang(lang) {
    methodNotSupportedInReactNative();
    this.sendMessageToCallMachine({ action: DAILY_METHOD_SET_LANG, lang });
    return this;
  }

  setProxyUrl(proxyUrl) {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_PROXYURL,
      proxyUrl,
    });
    return this;
  }

  setIceConfig(iceConfig) {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_ICE_CONFIG,
      iceConfig,
    });
    return this;
  }

  meetingSessionSummary() {
    if ([DAILY_STATE_LEFT, DAILY_STATE_ERROR].includes(this._callState)) {
      return this._finalSummaryOfPrevSession;
    }
    return this._meetingSessionSummary;
  }

  async getMeetingSession() {
    console.warn(
      'getMeetingSession() is deprecated: use meetingSessionSummary(), which will return immediately'
    );
    // Validate call state: meeting session details are only available
    // once you have joined the meeting
    methodOnlySupportedAfterJoin(this._callState, 'getMeetingSession()');
    return new Promise((resolve) => {
      // Not doing the following so that we can log and monitor usage of
      // this now deprecated function
      // resolve({ meetingSession: this.meetingSessionSummary() });
      const k = (msg) => {
        delete msg.action;
        delete msg.callbackStamp;
        resolve(msg);
      };
      this.sendMessageToCallMachine(
        { action: DAILY_METHOD_GET_MEETING_SESSION },
        k
      );
    });
  }

  meetingSessionState() {
    // Validate call state: meeting session details are only available
    // once you have joined the meeting
    methodOnlySupportedAfterJoin(this._callState, 'meetingSessionState');

    // currently only default values returned
    return this._meetingSessionState;
  }

  setMeetingSessionData(data, mergeStrategy = 'replace') {
    methodOnlySupportedInCallObject(
      this._callObjectMode,
      'setMeetingSessionData()'
    );

    // Validate call state: session data can only be set once you have
    // joined the meeting
    methodOnlySupportedAfterJoin(this._callState, 'setMeetingSessionData');

    try {
      validateSessionDataUpdate(data, mergeStrategy);
    } catch (e) {
      console.error(e);
      throw e;
    }
    try {
      this.sendMessageToCallMachine({
        action: DAILY_METHOD_SET_SESSION_DATA,
        data,
        mergeStrategy,
      });
    } catch (e) {
      // Probably data was not structured-clonable and couldn't be sent in the
      // message to the call machine...
      throw new Error(`Error setting meeting session data: ${e}`);
    }
  }

  setUserName(name, options) {
    this.properties.userName = name;
    return new Promise((resolve) => {
      const k = (msg) => {
        delete msg.action;
        delete msg.callbackStamp;
        resolve(msg);
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_SET_USER_NAME,
          name: name ?? '',
          thisMeetingOnly:
            isReactNative() || (options ? !!options.thisMeetingOnly : false),
        },
        k
      );
    });
  }

  async setUserData(data) {
    try {
      validateUserData(data);
    } catch (e) {
      console.error(e);
      throw e;
    }
    this.properties.userData = data;

    if (!this._callMachineInitialized) return;

    return new Promise((resolve) => {
      const k = (msg) => {
        delete msg.action;
        delete msg.callbackStamp;
        resolve(msg);
      };
      try {
        this.sendMessageToCallMachine(
          {
            action: DAILY_METHOD_SET_USER_DATA,
            userData: data,
          },
          k
        );
      } catch (e) {
        // Probably userData was not structured-clonable and couldn't be sent in
        // a message to the call machine...
        throw new Error(`Error setting user data: ${e}`);
      }
    });
  }

  validateAudioLevelInterval(interval) {
    if (interval && (interval < 100 || typeof interval !== 'number')) {
      throw new Error(
        'The interval must be a number greater than or equal to 100 milliseconds.'
      );
    }
  }

  startLocalAudioLevelObserver(interval) {
    if (!browserSupportsLocalAudioLevelObservers() && !isReactNative()) {
      throw new Error(
        'startLocalAudioLevelObserver() is not supported on this browser'
      );
    }
    this.validateAudioLevelInterval(interval);
    if (!this._callMachineInitialized) {
      this._preloadCache.localAudioLevelObserver = {
        enabled: true,
        interval: interval,
      };
      return;
    }
    // Optimistic update
    this._isLocalAudioLevelObserverRunning = true;
    return new Promise((resolve, reject) => {
      let k = (msg) => {
        this._isLocalAudioLevelObserverRunning = !msg.error;
        if (msg.error) {
          reject({ error: msg.error });
        } else {
          resolve();
        }
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_START_LOCAL_AUDIO_LEVEL_OBSERVER,
          interval,
        },
        k
      );
    });
  }

  isLocalAudioLevelObserverRunning() {
    return this._isLocalAudioLevelObserverRunning;
  }

  stopLocalAudioLevelObserver() {
    this._preloadCache.localAudioLevelObserver = null;
    this._localAudioLevel = 0;
    this._isLocalAudioLevelObserverRunning = false;
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_STOP_LOCAL_AUDIO_LEVEL_OBSERVER,
    });
  }

  startRemoteParticipantsAudioLevelObserver(interval) {
    this.validateAudioLevelInterval(interval);
    if (!this._callMachineInitialized) {
      this._preloadCache.remoteParticipantsAudioLevelObserver = {
        enabled: true,
        interval: interval,
      };
      return;
    }
    // Optimistic update
    this._isRemoteParticipantsAudioLevelObserverRunning = true;
    return new Promise((resolve, reject) => {
      let k = (msg) => {
        this._isRemoteParticipantsAudioLevelObserverRunning = !msg.error;
        if (msg.error) {
          reject({ error: msg.error });
        } else {
          resolve();
        }
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_START_REMOTE_PARTICIPANTS_AUDIO_LEVEL_OBSERVER,
          interval,
        },
        k
      );
    });
  }

  isRemoteParticipantsAudioLevelObserverRunning() {
    return this._isRemoteParticipantsAudioLevelObserverRunning;
  }

  stopRemoteParticipantsAudioLevelObserver() {
    this._preloadCache.remoteParticipantsAudioLevelObserver = null;
    this._remoteParticipantsAudioLevel = {};
    this._isRemoteParticipantsAudioLevelObserverRunning = false;
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_STOP_REMOTE_PARTICIPANTS_AUDIO_LEVEL_OBSERVER,
    });
  }

  async startCamera(properties = {}) {
    // Validate mode.
    methodOnlySupportedInCallObject(this._callObjectMode, 'startCamera()');

    // Validate call state: startCamera() is only allowed if you haven't
    // already joined (or aren't in the process of joining).
    methodOnlySupportedBeforeJoin(
      this._callState,
      this._isPreparingToJoin,
      'startCamera()',
      'Did you mean to use setLocalAudio() and/or setLocalVideo() instead?'
    );

    if (this.needsLoad()) {
      try {
        await this.load(properties);
      } catch (e) {
        return Promise.reject(e);
      }
    } else {
      // Ensure that any provided url or token doesn't conflict with url or
      // token already used to preAuth()
      if (this._didPreAuth) {
        if (properties.url && properties.url !== this.properties.url) {
          console.error(
            `url in startCamera() is different than the one used in preAuth()`
          );
          return Promise.reject();
        }
        if (properties.token && properties.token !== this.properties.token) {
          console.error(
            `token in startCamera() is different than the one used in preAuth()`
          );
          return Promise.reject();
        }
      }
      // validate the properties, and ensure that dailyConfig properties on the
      // window are updated. Note: If the bundle hasn't been loaded, this occurs
      // as part of the load() process
      this.validateProperties(properties);
      this.properties = { ...this.properties, ...properties };
    }

    return new Promise((resolve, reject) => {
      let k = (msg) => {
        if (msg.error) {
          reject(msg.error);
          return;
        }
        resolve({ camera: msg.camera, mic: msg.mic, speaker: msg.speaker });
      };
      this._preloadCache.inputSettings = this._prepInputSettingsForSharing(
        this._inputSettings,
        false
      );
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_START_CAMERA,
          properties: makeSafeForPostMessage(
            this.properties,
            this.callClientId
          ),
          preloadCache: makeSafeForPostMessage(
            this._preloadCache,
            this.callClientId
          ),
        },
        k
      );
    });
  }

  validateCustomTrack(track, mode, trackName) {
    if (trackName && trackName.length > 50) {
      throw new Error(
        'Custom track `trackName` must not be more than 50 characters'
      );
    }
    if (mode) {
      // Since no property from DailyMicAudioModeSettings is required, we are just checking if It is an object
      if (mode !== 'music' && mode !== 'speech' && !(mode instanceof Object)) {
        throw new Error(
          'Custom track `mode` must be either `music` | `speech` | `DailyMicAudioModeSettings` or `undefined`'
        );
      }
    }
    const isUsingReservedTrackName = trackName
      ? [
          'audio',
          'video',
          'cam-audio',
          'cam-video',
          'screenVideo',
          'screenAudio',
          'screen-video',
          'screen-audio',
          'rmpAudio',
          'rmpVideo',
          'customVideoDefaults',
        ].includes(trackName)
      : false;
    if (isUsingReservedTrackName) {
      throw new Error(
        'Custom track `trackName` must not match a track name already used by daily: ' +
          'audio, video, cam-audio, cam-video, screenVideo, screenAudio, screen-video, screen-audio, rmpAudio, rmpVideo, customVideoDefaults'
      );
    }
    if (!(track instanceof MediaStreamTrack)) {
      throw new Error(
        'Custom tracks provided must be instances of MediaStreamTrack'
      );
    }
  }

  // eslint-disable-next-line no-undef
  startCustomTrack(properties = { track, mode, trackName, ignoreAudioLevel }) {
    methodNotSupportedInReactNative();
    // The track is handed to the call machine through a same-window lookup,
    // which misses inside the Prebuilt iframe
    methodOnlySupportedInCallObject(this._callObjectMode, 'startCustomTrack()');
    // Validate meeting state: custom tracks are only available
    // once you have joined the meeting
    methodOnlySupportedAfterJoin(this._callState, 'startCustomTrack()');

    this.validateCustomTrack(
      properties.track,
      properties.mode,
      properties.trackName
    );

    return new Promise((resolve, reject) => {
      let k = (msg) => {
        if (msg.error) {
          reject({ error: msg.error });
        } else {
          resolve(msg.mediaTag);
        }
      };
      this._sharedTracks.customTrack = properties.track;
      properties.track = DAILY_CUSTOM_TRACK;
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_START_CUSTOM_TRACK,
          properties,
        },
        k
      );
    });
  }

  stopCustomTrack(trackName) {
    methodNotSupportedInReactNative();
    // Validate meeting state: custom tracks are only available
    // once you have joined the meeting
    methodOnlySupportedAfterJoin(this._callState, 'stopCustomTrack()');

    return new Promise((resolve) => {
      let k = (msg) => {
        resolve(msg.mediaTag);
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_STOP_CUSTOM_TRACK,
          mediaTag: trackName,
        },
        k
      );
    });
  }

  setCamera(cameraDeviceId) {
    methodOnlySupportedInReactNative();
    methodRequiresInitializedCallMachine(
      this._callMachineInitialized,
      'setCamera()'
    );

    return new Promise((resolve) => {
      let k = (msg) => {
        resolve({ device: msg.device });
      };
      this.sendMessageToCallMachine(
        { action: DAILY_METHOD_SET_CAMERA, cameraDeviceId },
        k
      );
    });
  }

  async setAudioDevice(deviceId) {
    methodOnlySupportedInReactNative();
    this.nativeUtils().setAudioDevice(deviceId);
    const currentAudioDevice = await this.nativeUtils().getAudioDevice();
    return { deviceId: currentAudioDevice };
  }

  cycleCamera(properties = {}) {
    return new Promise((resolve) => {
      let k = (msg) => {
        resolve({ device: msg.device });
      };
      this.sendMessageToCallMachine(
        { action: DAILY_METHOD_CYCLE_CAMERA, properties },
        k
      );
    });
  }

  cycleMic() {
    methodNotSupportedInReactNative();
    return new Promise((resolve) => {
      let k = (msg) => {
        resolve({ device: msg.device });
      };
      this.sendMessageToCallMachine({ action: DAILY_METHOD_CYCLE_MIC }, k);
    });
  }

  getCameraFacingMode() {
    methodOnlySupportedInReactNative();
    return new Promise((resolve) => {
      let k = (msg) => {
        resolve(msg.facingMode);
      };
      this.sendMessageToCallMachine(
        { action: DAILY_METHOD_GET_CAMERA_FACING_MODE },
        k
      );
    });
  }

  async setInputDevicesAsync({
    audioDeviceId,
    videoDeviceId,
    audioSource,
    videoSource,
  }) {
    methodNotSupportedInReactNative();
    // use audioDeviceId and videoDeviceId internally
    if (audioSource !== undefined) {
      audioDeviceId = audioSource;
    }
    if (videoSource !== undefined) {
      videoDeviceId = videoSource;
    }

    if (typeof audioDeviceId === 'boolean') {
      this._setAllowLocalAudio(audioDeviceId);
      audioDeviceId = undefined;
    }
    if (typeof videoDeviceId === 'boolean') {
      this._setAllowLocalVideo(videoDeviceId);
      videoDeviceId = undefined;
    }
    if (!(audioDeviceId || videoDeviceId)) {
      return await this.getInputDevices();
    }

    // cache these for use in subsequent calls
    let deviceSettings = {}; // for use when we need to return preload cache
    if (audioDeviceId) {
      if (audioDeviceId instanceof MediaStreamTrack) {
        this._sharedTracks.audioTrack = audioDeviceId;
        audioDeviceId = DAILY_CUSTOM_TRACK;
        deviceSettings.audio = { settings: { customTrack: audioDeviceId } };
      } else {
        delete this._sharedTracks.audioTrack;
        deviceSettings.audio = { settings: { deviceId: audioDeviceId } };
      }
    }
    if (videoDeviceId) {
      if (videoDeviceId instanceof MediaStreamTrack) {
        this._sharedTracks.videoTrack = videoDeviceId;
        videoDeviceId = DAILY_CUSTOM_TRACK;
        deviceSettings.video = { settings: { customTrack: videoDeviceId } };
      } else {
        delete this._sharedTracks.videoTrack;
        deviceSettings.video = { settings: { deviceId: videoDeviceId } };
      }
    }

    // if we're in callObject mode and not loaded yet, don't do anything
    if (this._callObjectMode && this.needsLoad()) {
      this._updatePreloadCacheInputSettings(deviceSettings, false);
      return this._devicesFromInputSettings(this._inputSettings);
    }

    return new Promise((resolve) => {
      let k = (msg) => {
        delete msg.action;
        delete msg.callbackStamp;

        if (msg.returnPreloadCache) {
          this._updatePreloadCacheInputSettings(deviceSettings, false);
          resolve(this._devicesFromInputSettings(this._inputSettings));
          return;
        }

        resolve(msg);
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_SET_INPUT_DEVICES,
          audioDeviceId,
          videoDeviceId,
        },
        k
      );
    });
  }

  async setOutputDeviceAsync({ outputDeviceId }) {
    methodNotSupportedInReactNative();
    if (!outputDeviceId || typeof outputDeviceId !== 'string') {
      throw new Error(
        'outputDeviceId must be provided and must be a valid device id'
      );
    }
    // cache this for use later
    this._preloadCache.outputDeviceId = outputDeviceId;

    // if we're in callObject mode and not loaded yet, don't do anything
    if (this._callObjectMode && this.needsLoad()) {
      return this._devicesFromInputSettings(this._inputSettings);
    }

    return new Promise((resolve, reject) => {
      let k = (msg) => {
        delete msg.action;
        delete msg.callbackStamp;

        if (msg.error) {
          const e = new Error(msg.error.message);
          e.type = msg.error.type;
          reject(e);
          return;
        }

        if (msg.returnPreloadCache) {
          resolve(this._devicesFromInputSettings(this._inputSettings));
          return;
        }

        resolve(msg);
      };

      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_SET_OUTPUT_DEVICE,
          outputDeviceId,
        },
        k
      );
    });
  }

  async getInputDevices() {
    if (this._callObjectMode && this.needsLoad()) {
      return this._devicesFromInputSettings(this._inputSettings);
    }

    return new Promise((resolve) => {
      let k = (msg) => {
        if (msg.returnPreloadCache) {
          resolve(this._devicesFromInputSettings(this._inputSettings));
          return;
        }

        resolve({ camera: msg.camera, mic: msg.mic, speaker: msg.speaker });
      };
      this.sendMessageToCallMachine(
        { action: DAILY_METHOD_GET_INPUT_DEVICES },
        k
      );
    });
  }

  nativeInCallAudioMode() {
    methodOnlySupportedInReactNative();
    return this._nativeInCallAudioMode;
  }

  setNativeInCallAudioMode(inCallAudioMode) {
    methodOnlySupportedInReactNative();
    if (
      ![NATIVE_AUDIO_MODE_VIDEO_CALL, NATIVE_AUDIO_MODE_VOICE_CALL].includes(
        inCallAudioMode
      )
    ) {
      console.error('invalid in-call audio mode specified: ', inCallAudioMode);
      return;
    }

    if (inCallAudioMode === this._nativeInCallAudioMode) {
      return;
    }

    // Set new audio mode (video call, audio call) to use when we're in a call
    this._nativeInCallAudioMode = inCallAudioMode;

    // If we're in a call now, apply the new audio mode
    // (assuming automatic audio device management isn't disabled)
    if (
      !this.disableReactNativeAutoDeviceManagement('audio') &&
      _isCallPendingOrOngoing(this._callState, this._isPreparingToJoin)
    ) {
      this.nativeUtils().setAudioMode(this._nativeInCallAudioMode);
    }

    return this;
  }

  async preAuth(properties = {}) {
    // Validate mode.
    methodOnlySupportedInCallObject(this._callObjectMode, 'preAuth()');

    // Validate call state: pre-auth is only allowed if you haven't already
    // joined (or aren't in the process of joining).
    methodOnlySupportedBeforeJoin(
      this._callState,
      this._isPreparingToJoin,
      'preAuth()'
    );

    // Load call machine bundle, if needed.
    if (this.needsLoad()) {
      await this.load(properties);
    }

    // Assign properties, ensuring that at a minimum url is set.
    if (!properties.url) {
      throw new Error('preAuth() requires at least a url to be provided');
    }
    this.validateProperties(properties);
    this.properties = { ...this.properties, ...properties };

    // Pre-auth with the server.
    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          return reject(msg.error);
        }

        if (!msg.access) {
          return reject(new Error('unknown error in preAuth()'));
        }

        // Set a flag indicating that we've pre-authed.
        // This flag has the effect of "locking in" url and token, so that they
        // can't be changed subsequently on join(), which would invalidate this
        // pre-auth.
        this._didPreAuth = true;

        resolve({ access: msg.access });
      };
      this._preloadCache.inputSettings = this._prepInputSettingsForSharing(
        this._inputSettings,
        false
      );
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_PREAUTH,
          properties: makeSafeForPostMessage(
            this.properties,
            this.callClientId
          ),
          preloadCache: makeSafeForPostMessage(
            this._preloadCache,
            this.callClientId
          ),
        },
        k
      );
    });
  }

  async load(properties) {
    if (!this.needsLoad()) {
      return;
    }

    if (this._destroyed) {
      this._logUseAfterDestroy();
      if (this.strictMode) {
        throw new Error('Use after destroy');
      }
    }

    if (properties) {
      this.validateProperties(properties);
      this.properties = { ...this.properties, ...properties };
    }

    // In iframe mode, we *must* have a meeting url
    // (As opposed to call object mode, where a meeting url, a base url, or no
    // url at all are all valid here)
    if (!this._callObjectMode && !this.properties.url) {
      throw new Error(
        "can't load iframe meeting because url property isn't set"
      );
    }

    this._updateCallState(DAILY_STATE_LOADING);
    this.emitDailyJSEvent({ action: DAILY_EVENT_LOADING });

    if (this._callObjectMode) {
      // non-iframe, callObjectMode
      return new Promise((resolve, reject) => {
        this._callObjectLoader.cancel();
        const startTime = Date.now();
        this._callObjectLoader.load(
          this.properties.dailyConfig,
          (wasNoOp) => {
            this._bundleLoadTime = wasNoOp ? 'no-op' : Date.now() - startTime;
            this._updateCallState(DAILY_STATE_LOADED);
            // Only need to emit event if load was a no-op, since the loaded
            // bundle won't be emitting it if it's not executed again
            wasNoOp && this.emitDailyJSEvent({ action: DAILY_EVENT_LOADED });
            resolve();
          },
          (error, willRetry) => {
            this.emitDailyJSEvent({ action: DAILY_EVENT_LOAD_ATTEMPT_FAILED });
            if (!willRetry) {
              this._handleFatalError({
                action: DAILY_EVENT_ERROR,
                errorMsg: error.msg,
                error: {
                  type: 'connection-error',
                  msg: 'Failed to load call object bundle.',
                  details: {
                    on: 'load',
                    sourceError: error,
                    bundleUrl: callObjectBundleUrl(this.properties.dailyConfig),
                  },
                },
              });
              reject(error.msg);
            }
          }
        );
      });
    } else {
      // iframe — cycle through base-domain candidates (daily.co →
      // dailywebrtc.com → .net) once each so a .co TLD DNS outage doesn't
      // block loading (ENG-9038). Per-domain timeout is slightly longer than
      // the bundle loader's per-attempt timeout so the bundle has a chance to
      // succeed before we abandon a domain.
      const meetingUrl = this.assembleMeetingUrl();
      const candidates = iframeUrlCandidates(
        meetingUrl,
        this.properties.dailyConfig
      );

      return new Promise((resolve, reject) => {
        let candidateIndex = 0;

        const tryCandidate = () => {
          if (candidateIndex >= candidates.length) {
            const errorMsg =
              'Timed out attempting to load the call. Please check your network connection and try again.';
            this._iframe.srcdoc = buildIframeErrorPage(
              'Failed to load',
              errorMsg
            );
            this._handleFatalError({
              action: DAILY_EVENT_ERROR,
              errorMsg,
              error: {
                type: 'connection-error',
                msg: errorMsg,
                details: {
                  on: 'load',
                  sourceError: {
                    msg: `Timed out (>${IFRAME_LOAD_TIMEOUT_MS} ms) when loading call frame`,
                    type: 'timeout',
                  },
                  candidateCount: candidates.length,
                },
              },
              preserveIframe: true,
            });
            reject(errorMsg);
            return;
          }

          const candidateUrl = candidates[candidateIndex++];
          this._iframe.src = maybeProxyHttpsUrl(
            candidateUrl,
            this.properties.dailyConfig
          );

          const frameLoadTimeout = setTimeout(() => {
            if (this._loadedCallback) {
              this._loadedCallback = null;
              tryCandidate();
            }
          }, IFRAME_LOAD_TIMEOUT_MS);

          this._loadedCallback = (error) => {
            clearTimeout(frameLoadTimeout);
            if (this._callState === DAILY_STATE_ERROR) {
              reject(error);
              return;
            }
            setResolvedBaseDomain(baseDomainFromUrl(candidateUrl));
            this._updateCallState(DAILY_STATE_LOADED);
            if (this.properties.cssFile || this.properties.cssText) {
              this.loadCss(this.properties);
            }
            resolve();
          };
        };

        tryCandidate();
      });
    }
  }

  async join(properties = {}) {
    if (this._testCallInProgress) {
      this.stopTestCallQuality();
    }

    // At this point a room url must have been provided, either now via join()
    // or previously via load(), startCamera(), or preAuth()
    if (!properties.url && !this.properties.url) {
      const msg = 'No room URL has been provided';
      console.error(msg);
      return Promise.reject(new Error(msg));
    }

    let newCss = false;
    if (this.needsLoad()) {
      this.updateIsPreparingToJoin(true);
      try {
        await this.load(properties);
      } catch (e) {
        this.updateIsPreparingToJoin(false);
        return Promise.reject(e);
      }
    } else {
      newCss = !!(this.properties.cssFile || this.properties.cssText);

      // Validate that any provided url or token doesn't conflict with url or
      // token already used to preAuth()
      if (this._didPreAuth) {
        if (properties.url && properties.url !== this.properties.url) {
          console.error(
            `url in join() is different than the one used in preAuth()`
          );
          this.updateIsPreparingToJoin(false);
          return Promise.reject();
        }
        if (properties.token && properties.token !== this.properties.token) {
          console.error(
            `token in join() is different than the one used in preAuth()`
          );
          this.updateIsPreparingToJoin(false);
          return Promise.reject();
        }
      }

      // In iframe mode, validate that url we're using to join() doesn't
      // conflict with the url we used to load()
      if (properties.url && !this._callObjectMode) {
        if (properties.url && properties.url !== this.properties.url) {
          console.error(
            `url in join() is different than the one used in load() (${this.properties.url} -> ${properties.url})`
          );
          this.updateIsPreparingToJoin(false);
          return Promise.reject();
        }
      }

      // Validate and assign properties to this.properties, for use by call
      // machine
      this.validateProperties(properties);
      this.properties = { ...this.properties, ...properties };
    }

    // only update if showLocalVideo/showParticipantsBar are being explicitly set
    if (properties.showLocalVideo !== undefined) {
      if (this._callObjectMode) {
        console.error('showLocalVideo is not available in callObject mode');
      } else {
        this._showLocalVideo = !!properties.showLocalVideo;
      }
    }
    if (properties.showParticipantsBar !== undefined) {
      if (this._callObjectMode) {
        console.error(
          'showParticipantsBar is not available in callObject mode'
        );
      } else {
        this._showParticipantsBar = !!properties.showParticipantsBar;
      }
    }

    if (
      this._callState === DAILY_STATE_JOINED ||
      this._callState === DAILY_STATE_JOINING
    ) {
      console.warn('already joined meeting, call leave() before joining again');
      this.updateIsPreparingToJoin(false);
      return;
    }
    this._updateCallState(DAILY_STATE_JOINING, false);
    this.emitDailyJSEvent({ action: DAILY_EVENT_JOINING_MEETING });

    // set input settings in the preload cache
    this._preloadCache.inputSettings = this._prepInputSettingsForSharing(
      this._inputSettings || {},
      false
    );

    let k = (msg) => {
      // in case we get other callbacks before join completes
      if (msg.error && this._joinedCallback) {
        this._joinedCallback(null, msg.error);
        this._joinedCallback = null;
      }
    };

    this.sendMessageToCallMachine(
      {
        action: DAILY_METHOD_JOIN,
        properties: makeSafeForPostMessage(this.properties, this.callClientId),
        preloadCache: makeSafeForPostMessage(
          this._preloadCache,
          this.callClientId
        ),
      },
      k
    );

    return new Promise((resolve, reject) => {
      this._joinedCallback = (participants, error) => {
        if (this._callState === DAILY_STATE_ERROR) {
          reject(error);
          return;
        } else if (error) {
          // join failed due to non-fatal error. don't reset everything,
          // just the call state
          this._updateCallState(DAILY_STATE_LEFT);
          reject(error);
          return;
        }
        this._updateCallState(DAILY_STATE_JOINED);
        if (participants) {
          for (var id in participants) {
            if (this._callObjectMode) {
              const store = this._callMachine().store;
              Participant.addTracks(participants[id], store);
              Participant.addCustomTracks(participants[id], store);
              Participant.addLegacyTracks(
                participants[id],
                this._participants[id],
                store
              );
            }
            this._participants[id] = { ...participants[id] };
            this.toggleParticipantAudioBasedOnNativeAudioFocus();
          }
        }
        if (newCss) {
          this.loadCss(this.properties);
        }
        resolve(participants);
      };
    });
  }

  async leave() {
    if (this._testCallInProgress) {
      this.stopTestCallQuality();
    }
    return new Promise((resolve) => {
      if (
        this._callState === DAILY_STATE_LEFT ||
        this._callState === DAILY_STATE_ERROR
      ) {
        // nothing to do, here, just resolve
        resolve();
      } else if (this._callObjectLoader && !this._callObjectLoader.loaded) {
        // If call object bundle never successfully loaded, cancel load if
        // needed and clean up state immediately (without waiting for call
        // machine to clean up its state).
        this._callObjectLoader.cancel();
        this._updateCallState(DAILY_STATE_LEFT);
        this.resetMeetingDependentVars();
        this.emitDailyJSEvent({ action: DAILY_STATE_LEFT });
        resolve();
      } else {
        this._resolveLeave = resolve;
        // TODO: the possibility that the iframe call machine is not yet loaded
        // is never handled here...
        this.sendMessageToCallMachine({ action: DAILY_METHOD_LEAVE });
      }
    });
  }

  async startScreenShare(captureOptions = {}) {
    if (captureOptions.mediaStream) {
      // The stream is handed to the call machine through a same-window lookup,
      // which misses inside the Prebuilt iframe
      methodOnlySupportedInCallObject(
        this._callObjectMode,
        'startScreenShare() with `mediaStream`'
      );
    }
    methodRequiresInitializedCallMachine(
      this._callMachineInitialized,
      'startScreenShare()'
    );

    if (captureOptions.screenVideoSendSettings) {
      this._validateVideoSendSettings(
        'screenVideo',
        captureOptions.screenVideoSendSettings
      );
    }
    if (captureOptions.mediaStream) {
      this._sharedTracks.screenMediaStream = captureOptions.mediaStream;
      captureOptions.mediaStream = DAILY_CUSTOM_TRACK;
    }
    if (isReactNativeIOS()) {
      const nativeUtils = this.nativeUtils();
      const isScreenBeingCaptured = await nativeUtils.isScreenBeingCaptured();
      if (isScreenBeingCaptured) {
        this.emitDailyJSEvent({
          action: DAILY_EVENT_NONFATAL_ERROR,
          type: DAILY_SCREEN_SHARE_ERROR_TYPE,
          errorMsg:
            'Could not start the screen sharing. The screen is already been captured!',
        });
        return;
      }
      const screenCaptureStartCallback = () => {
        nativeUtils.setSystemScreenCaptureStartCallback(null);
        this.sendMessageToCallMachine({
          action: DAILY_METHOD_START_SCREENSHARE,
          captureOptions,
        });
      };
      nativeUtils.setSystemScreenCaptureStartCallback(
        screenCaptureStartCallback
      );
      nativeUtils.presentSystemScreenCapturePrompt();
    } else {
      this.sendMessageToCallMachine({
        action: DAILY_METHOD_START_SCREENSHARE,
        captureOptions,
      });
    }
  }

  stopScreenShare() {
    methodRequiresInitializedCallMachine(
      this._callMachineInitialized,
      'stopScreenShare()'
    );
    this.sendMessageToCallMachine({ action: DAILY_METHOD_STOP_SCREENSHARE });
  }

  startRecording(args = {}) {
    // validate recordingType if set
    const recType = args.type;
    if (
      recType &&
      !(
        recType === 'cloud' ||
        recType === 'cloud-audio-only' ||
        recType === 'raw-tracks' ||
        recType === 'local'
      )
    ) {
      throw new Error(
        `invalid type: ${recType}, allowed values 'cloud', 'cloud-audio-only', 'raw-tracks', or 'local'`
      );
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_START_RECORDING,
      ...args,
    });
  }

  updateRecording({ layout = { preset: 'default' }, instanceId }) {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_UPDATE_RECORDING,
      layout,
      instanceId,
    });
  }

  updateRawTracksRecording({ participants, instanceId } = {}) {
    methodOnlySupportedAfterJoin(this._callState, 'updateRawTracksRecording()');
    validateRawTracksRecordingUpdate(participants, instanceId);
    return new Promise((resolve, reject) => {
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_UPDATE_RAW_TRACKS_RECORDING,
          participants,
          instanceId,
        },
        (msg) => (msg.error ? reject(msg.error) : resolve())
      );
    });
  }

  stopRecording(args = {}) {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_STOP_RECORDING,
      ...args,
    });
  }

  startLiveStreaming(args = {}) {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_START_LIVE_STREAMING,
      ...args,
    });
  }

  updateLiveStreaming({ layout = { preset: 'default' }, instanceId }) {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_UPDATE_LIVE_STREAMING,
      layout,
      instanceId,
    });
  }

  addLiveStreamingEndpoints({ endpoints, instanceId }) {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_UPDATE_LIVE_STREAMING_ENDPOINTS,
      endpointsOp: UPDATE_LIVE_STREAMING_ENDPOINTS_OP.ADD_ENDPOINTS,
      endpoints,
      instanceId,
    });
  }

  removeLiveStreamingEndpoints({ endpoints, instanceId }) {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_UPDATE_LIVE_STREAMING_ENDPOINTS,
      endpointsOp: UPDATE_LIVE_STREAMING_ENDPOINTS_OP.REMOVE_ENDPOINTS,
      endpoints,
      instanceId,
    });
  }

  stopLiveStreaming(args = {}) {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_STOP_LIVE_STREAMING,
      ...args,
    });
  }

  validateDailyConfig(dailyConfig) {
    // validate simulcastEncodings
    if (dailyConfig.camSimulcastEncodings) {
      console.warn(
        'camSimulcastEncodings is deprecated. Use sendSettings, found in DailyCallOptions, to provide camera simulcast settings.'
      );
      this.validateSimulcastEncodings(dailyConfig.camSimulcastEncodings);
    }
    // warn for use of screenSimulcastEncodings
    if (dailyConfig.screenSimulcastEncodings) {
      console.warn(
        'screenSimulcastEncodings is deprecated. Use sendSettings, found in DailyCallOptions, to provide screen simulcast settings.'
      );
    }
    // warn for use of noAutoDefaultDeviceChange in Android Web
    if (isAndroidWeb() && dailyConfig.noAutoDefaultDeviceChange) {
      console.warn(
        'noAutoDefaultDeviceChange is not supported on Android, and will be ignored.'
      );
    }
  }

  validateSimulcastEncodings(
    encodings,
    validEncodingRanges = null,
    isMaxBitrateMandatory = false
  ) {
    if (!encodings) return;
    // validate simulcastEncodings
    if (!(encodings instanceof Array) && !Array.isArray(encodings)) {
      throw new Error(`encodings must be an Array`);
    }
    // max 3 layers
    if (!isValueInRange(encodings.length, 1, MAX_SIMULCAST_LAYERS)) {
      throw new Error(
        `encodings must be an Array with between 1 to ${MAX_SIMULCAST_LAYERS} layers`
      );
    }
    // check value within each simulcast layer
    for (let i = 0; i < encodings.length; i++) {
      const layer = encodings[i];
      this._validateEncodingLayerHasValidProperties(layer);
      for (let prop in layer) {
        // check property is valid
        if (simulcastEncodingsValidKeys.includes(prop)) {
          // property must be number
          if (typeof layer[prop] !== 'number') {
            throw new Error(`${prop} must be a number`);
          }

          if (validEncodingRanges) {
            // property must be within range
            let { min, max } = validEncodingRanges[prop];
            if (!isValueInRange(layer[prop], min, max)) {
              throw new Error(
                `${prop} value not in range. valid range: ${min} to ${max}`
              );
            }
          }
        } else if (!['active', 'scalabilityMode'].includes(prop)) {
          throw new Error(
            `Invalid key ${prop}, valid keys are:` +
              Object.values(simulcastEncodingsValidKeys)
          );
        }
      }
      // maxBitrate is sometimes mandatory
      // TODO: Update to `hasOwn` once minimum supported versions support it
      // https://caniuse.com/?search=hasOwn
      // eslint-disable-next-line no-prototype-builtins
      if (isMaxBitrateMandatory && !layer.hasOwnProperty('maxBitrate')) {
        throw new Error(`maxBitrate is not specified`);
      }
    }
  }

  async startRemoteMediaPlayer({
    url,
    settings = {
      state: DAILY_JS_REMOTE_MEDIA_PLAYER_SETTING.PLAY,
    },
  }) {
    try {
      validateRemotePlayerUrl(url);
      validateRemotePlayerSettings(settings);
      validateRemotePlayerEncodingSettings(settings);
    } catch (e) {
      console.error(`invalid argument Error: ${e}`);
      console.error(remoteMediaPlayerStartValidationHelpMsg());
      throw e;
    }

    return new Promise((resolve, reject) => {
      let k = (msg) => {
        if (msg.error) {
          reject({ error: msg.error, errorMsg: msg.errorMsg });
        } else {
          resolve({
            session_id: msg.session_id,
            remoteMediaPlayerState: {
              state: msg.state,
              settings: msg.settings,
            },
          });
        }
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_START_REMOTE_MEDIA_PLAYER,
          url: url,
          settings: settings,
        },
        k
      );
    });
  }

  async stopRemoteMediaPlayer(session_id) {
    if (typeof session_id !== 'string')
      throw new Error(' remotePlayerID must be of type string');

    return new Promise((resolve, reject) => {
      let k = (msg) => {
        if (msg.error) {
          reject({ error: msg.error, errorMsg: msg.errorMsg });
        } else {
          resolve();
        }
      };
      this.sendMessageToCallMachine(
        { action: DAILY_METHOD_STOP_REMOTE_MEDIA_PLAYER, session_id },
        k
      );
    });
  }

  async updateRemoteMediaPlayer({ session_id, settings }) {
    // TODO: Add check of the current_state === desired state
    // And resolve() from here itself.
    try {
      validateRemotePlayerSettings(settings);
    } catch (e) {
      console.error(`invalid argument Error: ${e}`);
      console.error(remoteMediaPlayerUpdateValidationHelpMsg());
      throw e;
    }

    return new Promise((resolve, reject) => {
      let k = (msg) => {
        if (msg.error) {
          reject({ error: msg.error, errorMsg: msg.errorMsg });
        } else {
          resolve({
            session_id: msg.session_id,
            remoteMediaPlayerState: {
              state: msg.state,
              settings: msg.settings,
            },
          });
        }
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_UPDATE_REMOTE_MEDIA_PLAYER,
          session_id: session_id,
          settings: settings,
        },
        k
      );
    });
  }

  startTranscription(args) {
    methodOnlySupportedAfterJoin(this._callState, 'startTranscription()');

    this.sendMessageToCallMachine({
      action: DAILY_METHOD_START_TRANSCRIPTION,
      ...args,
    });
  }

  updateTranscription(args) {
    methodOnlySupportedAfterJoin(this._callState, 'updateTranscription()');
    if (!args) {
      throw new Error(`updateTranscription Error: options is mandatory`);
    }
    // validate the args
    if (typeof args !== 'object') {
      throw new Error(`updateTranscription Error: options must be object type`);
    }
    // participants is either null or an array
    if (args.participants && !Array.isArray(args.participants)) {
      throw new Error(
        `updateTranscription Error: participants must be an array`
      );
    }

    this.sendMessageToCallMachine({
      action: DAILY_METHOD_UPDATE_TRANSCRIPTION,
      ...args,
    });
  }

  stopTranscription(args) {
    methodOnlySupportedAfterJoin(this._callState, 'stopTranscription()');
    if (args && typeof args !== 'object') {
      throw new Error(`stopTranscription Error: options must be object type`);
    }
    if (args && !args.instanceId) {
      throw new Error(`"instanceId" not provided`);
    }

    this.sendMessageToCallMachine({
      action: DAILY_METHOD_STOP_TRANSCRIPTION,
      ...args,
    });
  }

  async startDialOut(args) {
    methodOnlySupportedAfterJoin(this._callState, 'startDialOut()');

    const validateAudioCodec = (audioCodecs) => {
      if (audioCodecs) {
        if (!Array.isArray(audioCodecs)) {
          throw new Error(
            `Error starting dial out: audio codec must be an array`
          );
        }

        if (audioCodecs.length <= 0) {
          throw new Error(
            `Error starting dial out: audio codec array specified but empty`
          );
        }

        audioCodecs.forEach((codec) => {
          if (typeof codec !== 'string') {
            throw new Error(
              `Error starting dial out: audio codec must be a string`
            );
          }

          if (
            codec !== 'OPUS' &&
            codec !== 'PCMU' &&
            codec !== 'PCMA' &&
            codec !== 'G722'
          ) {
            throw new Error(
              `Error starting dial out: audio codec must be one of OPUS, PCMU, PCMA, G722`
            );
          }
        });
      }
    };

    const validateAudioVideoCodec = (codecs) => {
      if (codecs) {
        validateAudioCodec(codecs.audio);

        if (codecs.video) {
          if (!Array.isArray(codecs.video)) {
            throw new Error(
              `Error starting dial out: video codec must be an array`
            );
          }

          if (codecs.video.length <= 0) {
            throw new Error(
              `Error starting dial out: video codec array specified but empty`
            );
          }

          codecs.video.forEach((videoCodec) => {
            if (typeof videoCodec !== 'string') {
              throw new Error(
                `Error starting dial out: video codec must be a string`
              );
            }

            if (videoCodec !== 'H264' && videoCodec !== 'VP8') {
              throw new Error(
                `Error starting dial out: video codec must be H264 or VP8`
              );
            }
          });
        }
      }
    };

    if (!args.sipUri && !args.phoneNumber) {
      throw new Error(
        `Error starting dial out: either a sip uri or phone number must be provided`
      );
    }

    if (args.sipUri && args.phoneNumber) {
      throw new Error(
        `Error starting dial out: only one of sip uri or phone number must be provided`
      );
    }

    if (args.sipUri) {
      if (typeof args.sipUri !== 'string') {
        throw new Error(`Error starting dial out: sipUri must be a string`);
      }

      if (!args.sipUri.startsWith('sip:')) {
        throw new Error(
          `Error starting dial out: Invalid SIP URI, must start with 'sip:'`
        );
      }

      if (args.video) {
        if (typeof args.video !== 'boolean') {
          throw new Error(
            `Error starting dial out: video must be a boolean value`
          );
        }
      }

      validateSipVideoSettings(
        args.videoSettings,
        args.video,
        'Error starting dial out'
      );

      validateAudioVideoCodec(args.codecs);
    }

    if (args.phoneNumber) {
      if (typeof args.phoneNumber !== 'string') {
        throw new Error(
          `Error starting dial out: phoneNumber must be a string`
        );
      }

      // Must be a valid phone number as per E.164, example: +12268077097.
      const re = /^\+\d{1,}$/;
      if (!re.test(args.phoneNumber)) {
        throw new Error(
          `Error starting dial out: Invalid phone number, must be valid phone number as per E.164`
        );
      }

      if (args.codecs) {
        validateAudioCodec(args.codecs.audio);
      }
    }
    if (args.callerId) {
      if (typeof args.callerId !== 'string') {
        throw new Error(`Error starting dial out: callerId must be a string`);
      }
      if (args.sipUri) {
        throw new Error(
          `Error starting dial out: callerId not allowed with sipUri`
        );
      }
    }

    if (args.displayName) {
      if (typeof args.displayName !== 'string') {
        throw new Error(
          `Error starting dial out: displayName must be a string`
        );
      }
      if (args.displayName.length > 200) {
        throw new Error(
          `Error starting dial out: displayName length must be at most 200`
        );
      }
    }

    if (args.callerName !== undefined) {
      validateDialoutCallerName(args.callerName, 'Error starting dial out');
      if (args.phoneNumber) {
        throw new Error(
          `Error starting dial out: callerName not allowed with phoneNumber`
        );
      }
    }

    if (args.userId) {
      if (typeof args.userId !== 'string') {
        throw new Error(`Error starting dial out: userId must be a string`);
      }
      if (args.userId.length > 36) {
        throw new Error(
          `Error starting dial out: userId length must be less than or equal to 36`
        );
      }
    }

    validateDialoutExtension(args);

    if (args.permissions && args.permissions.canReceive) {
      const [isValid, invalidityReason] =
        CanReceivePermission.validateJSONObject(args.permissions.canReceive);

      if (!isValid) {
        throw new Error(invalidityReason);
      }
    }
    if (args.provider) {
      if (
        args.provider !== SIP_SERVICE_PROVIDER_DAILY &&
        args.provider !== SIP_SERVICE_PROVIDER_SIGNALWIRE
      ) {
        throw new Error(
          `Error: provider can be set only to '${SIP_SERVICE_PROVIDER_DAILY}' or '${SIP_SERVICE_PROVIDER_SIGNALWIRE}', got: ${args.provider}`
        );
      }
      if (args.phoneNumber && args.provider === SIP_SERVICE_PROVIDER_DAILY) {
        throw new Error(
          `Error starting dial out: "${SIP_SERVICE_PROVIDER_DAILY}" provider is not supported for phone number dial-out`
        );
      }
    } else {
      // signalwire is default to maintain backward compatibility
      args.provider = SIP_SERVICE_PROVIDER_SIGNALWIRE;
    }

    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve(msg);
        }
      };

      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_START_DIALOUT,
          ...args,
        },
        k
      );
    });
  }

  async startDialIn(args) {
    methodOnlySupportedAfterJoin(this._callState, 'startDialIn()');

    if (!args || typeof args !== 'object') {
      throw new Error(`Error starting dial in: args must be an object`);
    }

    if (typeof args.displayName !== 'string' || args.displayName.length === 0) {
      throw new Error(
        `Error starting dial in: displayName is required and must be a non-empty string`
      );
    }

    if (args.displayName.length > 200) {
      throw new Error(
        `Error starting dial in: displayName length must be at most 200`
      );
    }

    if (args.userId !== undefined && typeof args.userId !== 'string') {
      throw new Error(`Error starting dial in: userId must be a string`);
    }

    if (args.userId !== undefined && args.userId.length > 36) {
      throw new Error(
        `Error starting dial in: userId length must be less than or equal to 36`
      );
    }

    if (args.video !== undefined && typeof args.video !== 'boolean') {
      throw new Error(`Error starting dial in: video must be a boolean`);
    }

    validateSipVideoSettings(
      args.videoSettings,
      args.video,
      'Error starting dial in'
    );

    if (
      args.sipEndpoint !== undefined &&
      typeof args.sipEndpoint !== 'string'
    ) {
      throw new Error(`Error starting dial in: sipEndpoint must be a string`);
    }

    if (
      args.codecs !== undefined &&
      (typeof args.codecs !== 'object' || args.codecs === null)
    ) {
      throw new Error(`Error starting dial in: codecs must be an object`);
    }

    if (
      args.permissions !== undefined &&
      (typeof args.permissions !== 'object' || args.permissions === null)
    ) {
      throw new Error(`Error starting dial in: permissions must be an object`);
    }

    if (!args.provider) {
      args = { ...args, provider: SIP_SERVICE_PROVIDER_SIGNALWIRE };
    } else if (
      args.provider !== SIP_SERVICE_PROVIDER_DAILY &&
      args.provider !== SIP_SERVICE_PROVIDER_SIGNALWIRE
    ) {
      throw new Error(
        `Error starting dial in: provider must be '${SIP_SERVICE_PROVIDER_DAILY}' or '${SIP_SERVICE_PROVIDER_SIGNALWIRE}'`
      );
    }

    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve(msg);
        }
      };

      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_START_DIALIN,
          sipMode: SIP_MODE_DIALIN,
          ...args,
        },
        k
      );
    });
  }

  stopDialOut(args) {
    methodOnlySupportedAfterJoin(this._callState, 'stopDialOut()');

    return new Promise((resolve, reject) => {
      validateStopDialOut(args);
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve(msg);
        }
      };

      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_STOP_DIALOUT,
          ...args,
        },
        k
      );
    });
  }

  stopDialIn(args) {
    methodOnlySupportedAfterJoin(this._callState, 'stopDialIn()');

    return new Promise((resolve, reject) => {
      validateStopDialIn(args);
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve();
        }
      };

      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_STOP_DIALIN,
          ...args,
        },
        k
      );
    });
  }

  async sipCallTransfer(args) {
    methodOnlySupportedAfterJoin(this._callState, 'sipCallTransfer()');
    if (!args) {
      throw new Error(`sipCallTransfer() requires a sessionId and toEndPoint`);
    }
    args.useSipRefer = false;
    validateSipCallTransfer(args, 'sipCallTransfer');
    validateDialoutExtension(args);

    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve(msg);
        }
      };

      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_SIP_CALL_TRANSFER,
          ...args,
        },
        k
      );
    });
  }

  async sipRefer(args) {
    methodOnlySupportedAfterJoin(this._callState, 'sipRefer()');
    if (!args) {
      throw new Error(`sessionId and toEndPoint are mandatory parameter`);
    }
    args.useSipRefer = true;
    validateSipCallTransfer(args, 'sipRefer');

    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve(msg);
        }
      };

      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_SIP_CALL_TRANSFER,
          ...args,
        },
        k
      );
    });
  }

  async sendDTMF(args) {
    methodOnlySupportedAfterJoin(this._callState, 'sendDTMF()');

    validateSendDTMF(args);

    args.method = args.method || 'auto';
    args.digitDurationMs = args.digitDurationMs || 500;

    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve(msg);
        }
      };

      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_SEND_DTMF,
          ...args,
        },
        k
      );
    });
  }

  getNetworkStats() {
    if (this._callState !== DAILY_STATE_JOINED) {
      let stats = { latest: {} };
      return Promise.resolve({ stats, ...this._network });
    }
    return new Promise((resolve) => {
      let k = (msg) => {
        resolve({ ...this._network, stats: msg.stats });
      };
      this.sendMessageToCallMachine({ action: DAILY_METHOD_GET_CALC_STATS }, k);
    });
  }

  async testWebsocketConnectivity() {
    methodNotSupportedDuringTestCall(
      this._testCallInProgress,
      `testWebsocketConnectivity()`
    );
    if (this.needsLoad()) {
      try {
        await this.load();
      } catch (e) {
        return Promise.reject(e);
      }
    }

    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve(msg.results);
        }
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_TEST_WEBSOCKET_CONNECTIVITY,
        },
        k
      );
    });
  }

  abortTestWebsocketConnectivity() {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_ABORT_TEST_WEBSOCKET_CONNECTIVITY,
    });
  }

  _validateVideoTrackForNetworkTests(videoTrack) {
    if (!videoTrack) {
      console.error(
        'Missing video track. You must provide a video track in order to run this test.'
      );
      return false;
    }
    if (!(videoTrack instanceof MediaStreamTrack)) {
      console.error('Video track needs to be of type `MediaStreamTrack`.');
      return false;
    }
    if (!isPlayable(videoTrack, { isLocalScreenVideo: false })) {
      console.error(
        'Video track is not playable. This test needs a live video track.'
      );
      return false;
    }
    return true;
  }

  async testCallQuality() {
    methodNotSupportedInReactNative();
    methodOnlySupportedInCallObject(this._callObjectMode, 'testCallQuality()');
    methodRequiresInitializedCallMachine(
      this._callMachineInitialized,
      'testCallQuality()',
      null,
      true
    );
    methodOnlySupportedBeforeJoin(
      this._callState,
      this._isPreparingToJoin,
      'testCallQuality()'
    );

    // it's ok to call this method when a test is already running. we
    // simply wait for the same promise and return the same results from
    // ongoing one. BUT only the first test run should modify our flag.
    const _testCallAlreadyInProgress = this._testCallAlreadyInProgress;
    const _maybeUpdateTestCallInProgressFlag = (inProgress) => {
      if (!_testCallAlreadyInProgress) {
        this._testCallInProgress = inProgress;
      }
    };
    _maybeUpdateTestCallInProgressFlag(true);

    if (this.needsLoad()) {
      try {
        // fun fact: sometimes when we call the loader's load() we don't
        // actually load the call bundle, we just call a global function
        // _dailyCallObjectSetup() to reinstall the call-bundle's message
        // handler. meanwhile: needsLoad() checks against _callState and will
        // return false if LOADED (which load() sets). Since the test call does
        // not otherwise update our _callState to things like JOINED/LEFT but it
        // WILL leave a call and remove the listener, we need to set the
        // _callState back to what it was so future needsLoad() checks do the
        // right thing
        const _preloadCallState = this._callState;
        await this.load();
        this._callState = _preloadCallState;
      } catch (e) {
        _maybeUpdateTestCallInProgressFlag(false);
        return Promise.reject(e);
      }
    }

    return new Promise((resolve) => {
      const k = (msg) => {
        const { result, ...data } = msg.results;
        if (result === 'failed') {
          let sentryError = { ...data };
          if (data.error?.details) {
            data.error.details = JSON.parse(data.error.details);
            sentryError.error = {
              ...sentryError.error,
              details: { ...sentryError.error.details },
            };
            sentryError.error.details.duringTest = 'testCallQuality';
          } else {
            // we want to add details to the sentryError we send but
            // be careful not to modify the one we return
            sentryError.error = sentryError.error
              ? { ...sentryError.error }
              : {};
            sentryError.error.details = {
              duringTest: 'testCallQuality',
            };
          }
          this._maybeSendToSentry(sentryError);
        }
        _maybeUpdateTestCallInProgressFlag(false);
        resolve({ result, ...data });
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_TEST_CALL_QUALITY,
          dailyJsVersion: this.properties.dailyJsVersion,
        },
        k
      );
    });
  }

  stopTestCallQuality() {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_STOP_TEST_CALL_QUALITY,
    });
  }

  async testConnectionQuality(args) {
    let stats;
    if (isReactNative()) {
      console.warn(`testConnectionQuality() is deprecated: use \
testPeerToPeerCallQuality() instead`);
      stats = await this.testPeerToPeerCallQuality(args);
    } else {
      console.warn(`testConnectionQuality() is deprecated: use \
testCallQuality() instead`);
      stats = await this.testCallQuality();
    }
    // return backwards compatible type
    let bcStats = {
      result: stats.result,
      secondsElapsed: stats.secondsElapsed,
    };
    if (stats.data) {
      bcStats.data = {
        maxRTT: stats.data.maxRoundTripTime,
        packetLoss: stats.data.avgRecvPacketLoss,
      };
    }
    return bcStats;
  }

  async testPeerToPeerCallQuality(args) {
    methodNotSupportedDuringTestCall(
      this._testCallInProgress,
      `testPeerToPeerCallQuality()`
    );
    if (this.needsLoad()) {
      try {
        await this.load();
      } catch (e) {
        return Promise.reject(e);
      }
    }

    const { videoTrack, duration } = args;

    if (!this._validateVideoTrackForNetworkTests(videoTrack)) {
      throw new Error('Video track error');
    } else {
      this._sharedTracks.videoTrackForConnectionQualityTest = videoTrack;
    }

    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve(msg.results);
        }
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_TEST_P2P_CALL_QUALITY,
          duration: duration,
        },
        k
      );
    });
  }

  stopTestConnectionQuality() {
    if (isReactNative()) {
      console.warn(`stopTestConnectionQuality() is deprecated: use \
testPeerToPeerCallQuality() and stopTestPeerToPeerCallQuality() instead`);
      this.stopTestPeerToPeerCallQuality();
    } else {
      console.warn(`stopTestConnectionQuality() is deprecated: use \
testCallQuality() and stopTestCallQuality() instead`);
      this.stopTestCallQuality();
    }
  }

  stopTestPeerToPeerCallQuality() {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_STOP_TEST_P2P_CALL_QUALITY,
    });
  }

  async testNetworkConnectivity(videoTrack) {
    methodNotSupportedDuringTestCall(
      this._testCallInProgress,
      `testNetworkConnectivity()`
    );
    if (this.needsLoad()) {
      try {
        await this.load();
      } catch (e) {
        return Promise.reject(e);
      }
    }

    if (!this._validateVideoTrackForNetworkTests(videoTrack)) {
      throw new Error('Video track error');
    } else {
      this._sharedTracks.videoTrackForNetworkConnectivityTest = videoTrack;
    }

    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve(msg.results);
        }
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_TEST_NETWORK_CONNECTIVITY,
        },
        k
      );
    });
  }

  abortTestNetworkConnectivity() {
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_ABORT_TEST_NETWORK_CONNECTIVITY,
    });
  }

  getCpuLoadStats() {
    return new Promise((resolve) => {
      if (this._callState !== DAILY_STATE_JOINED) {
        resolve({
          cpuLoadState: undefined,
          cpuLoadStateReason: undefined,
          stats: {},
        });
        return;
      }
      let k = (msg) => {
        resolve(msg.cpuStats);
      };
      this.sendMessageToCallMachine(
        { action: DAILY_METHOD_GET_CPU_LOAD_STATS },
        k
      );
    });
  }

  _validateEncodingLayerHasValidProperties(layer) {
    const layerHasProperties = Object.keys(layer)?.length > 0;
    if (!layerHasProperties) {
      throw new Error(
        `Empty encoding is not allowed. At least one of these valid keys should be specified:` +
          Object.values(simulcastEncodingsValidKeys)
      );
    }
  }

  _validateVideoSendSettings(trackName, videoSendSettings) {
    const videoSupportedPresets = [
      DEFAULT_VIDEO_SEND_SETTINGS_PRESET_KEY,
      LOW_BANDWIDTH_VIDEO_SEND_SETTINGS_PRESET_KEY,
      MEDIUM_BANDWIDTH_VIDEO_SEND_SETTINGS_PRESET_KEY,
      HIGH_BANDWIDTH_VIDEO_SEND_SETTINGS_PRESET_KEY,
      ADAPTIVE_02_LAYERS_VIDEO_SEND_SETTINGS_PRESET_KEY,
      ADAPTIVE_03_LAYERS_VIDEO_SEND_SETTINGS_PRESET_KEY,
    ];
    const screenVideoSupportedPresets = [
      DEFAULT_SCREEN_VIDEO_SEND_SETTINGS_PRESET_KEY,
      DETAIL_OPTIMIZED_SCREEN_VIDEO_SEND_SETTINGS_PRESET_KEY,
      MOTION_OPTIMIZED_SCREEN_VIDEO_SEND_SETTINGS_PRESET_KEY,
      MOTION_AND_DETAIL_BALANCED_SCREEN_VIDEO_SEND_SETTINGS_PRESET_KEY,
    ];
    const supportedPresets =
      trackName === 'screenVideo'
        ? screenVideoSupportedPresets
        : videoSupportedPresets;
    const supportedVideoSendSettingsErrorMsg = `Video send settings should be either an object or one of the supported presets: ${supportedPresets.join()}`;
    if (typeof videoSendSettings === 'string') {
      if (!supportedPresets.includes(videoSendSettings)) {
        throw new Error(supportedVideoSendSettingsErrorMsg);
      }
    } else {
      if (typeof videoSendSettings !== 'object') {
        throw new Error(supportedVideoSendSettingsErrorMsg);
      }
      if (
        !videoSendSettings.maxQuality &&
        !videoSendSettings.encodings &&
        videoSendSettings.allowAdaptiveLayers === undefined &&
        videoSendSettings.adaptiveLayerMaxBitrate === undefined &&
        videoSendSettings.startBitrate === undefined
      ) {
        throw new Error(
          `Video send settings must contain at least maxQuality, allowAdaptiveLayers, adaptiveLayerMaxBitrate, startBitrate or encodings attribute`
        );
      }
      if (videoSendSettings.startBitrate !== undefined) {
        const startBitrate = videoSendSettings.startBitrate;
        // The codec option takes kilobits per second, hence the minimum
        if (
          !Number.isInteger(startBitrate) ||
          startBitrate < 1000 ||
          startBitrate > 4294967295
        ) {
          throw new Error(
            `startBitrate must be a whole number of bits per second, between 1000 and 4294967295`
          );
        }
      }
      if (
        videoSendSettings.adaptiveLayerMaxBitrate !== undefined &&
        videoSendSettings.adaptiveLayerMaxBitrate !== null
      ) {
        const adaptiveLayerMaxBitrate =
          videoSendSettings.adaptiveLayerMaxBitrate;
        if (
          typeof adaptiveLayerMaxBitrate !== 'number' ||
          !Number.isFinite(adaptiveLayerMaxBitrate) ||
          adaptiveLayerMaxBitrate <= 0
        ) {
          throw new Error(
            `adaptiveLayerMaxBitrate must be a positive number, or null to remove the cap`
          );
        }
      }
      if (
        videoSendSettings.maxQuality &&
        ['low', 'medium', 'high'].indexOf(videoSendSettings.maxQuality) === -1
      ) {
        throw new Error(`maxQuality must be either low, medium or high`);
      }
      if (videoSendSettings.encodings) {
        let trowEncodingValidationError = false;
        switch (Object.keys(videoSendSettings.encodings).length) {
          case 1:
            trowEncodingValidationError = !videoSendSettings.encodings.low;
            break;
          case 2:
            trowEncodingValidationError =
              !videoSendSettings.encodings.low ||
              !videoSendSettings.encodings.medium;
            break;
          case 3:
            trowEncodingValidationError =
              !videoSendSettings.encodings.low ||
              !videoSendSettings.encodings.medium ||
              !videoSendSettings.encodings.high;
            break;
          default:
            trowEncodingValidationError = true;
        }
        if (trowEncodingValidationError) {
          throw new Error(
            `Encodings must be defined as: low, low and medium, or low, medium and high.`
          );
        }

        if (videoSendSettings.encodings.low) {
          this._validateEncodingLayerHasValidProperties(
            videoSendSettings.encodings.low
          );
        }
        if (videoSendSettings.encodings.medium) {
          this._validateEncodingLayerHasValidProperties(
            videoSendSettings.encodings.medium
          );
        }
        if (videoSendSettings.encodings.high) {
          this._validateEncodingLayerHasValidProperties(
            videoSendSettings.encodings.high
          );
        }
      }
    }
  }

  validateUpdateSendSettings(sendSettings) {
    if (!sendSettings || Object.keys(sendSettings).length === 0) {
      throw new Error(
        'Send settings must contain at least information for one track!'
      );
    }
    Object.entries(sendSettings).forEach(([trackName, videoSendSettings]) => {
      this._validateVideoSendSettings(trackName, videoSendSettings);
    });
  }

  updateSendSettings(sendSettings) {
    this.validateUpdateSendSettings(sendSettings);
    if (this.needsLoad()) {
      this._preloadCache.sendSettings = sendSettings;
      return { sendSettings: this._preloadCache.sendSettings };
    }
    // Ask call machine to update settings, then await callback.
    return new Promise((resolve, reject) => {
      const k = (msg) => {
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve(msg.sendSettings);
        }
      };
      this.sendMessageToCallMachine(
        {
          action: DAILY_METHOD_UPDATE_SEND_SETTINGS,
          sendSettings,
        },
        k
      );
    });
  }

  getSendSettings() {
    // Returns null if the user has never invoked updateSendSettings or joined a call
    return this._sendSettings || this._preloadCache.sendSettings;
  }

  getLocalAudioLevel() {
    return this._localAudioLevel;
  }

  getRemoteParticipantsAudioLevel() {
    return this._remoteParticipantsAudioLevel;
  }

  getActiveSpeaker() {
    methodNotSupportedInReactNative();
    return this._activeSpeaker;
  }

  setActiveSpeakerMode(enabled) {
    methodNotSupportedInReactNative();
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_ACTIVE_SPEAKER_MODE,
      enabled,
    });
    return this;
  }

  activeSpeakerMode() {
    methodNotSupportedInReactNative();
    return this._activeSpeakerMode;
  }

  subscribeToTracksAutomatically() {
    return this._preloadCache.subscribeToTracksAutomatically;
  }

  setSubscribeToTracksAutomatically(enabled) {
    // todo: is this actually true? doesn't the use of _preloadCache below mean you CAN call it?
    methodOnlySupportedAfterJoin(
      this._callState,
      'setSubscribeToTracksAutomatically()',
      'Use the subscribeToTracksAutomatically configuration property.'
    );

    this._preloadCache.subscribeToTracksAutomatically = enabled;
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_SUBSCRIBE_TO_TRACKS_AUTOMATICALLY,
      enabled,
    });
    return this;
  }

  async enumerateDevices() {
    if (this._callObjectMode) {
      let raw = await navigator.mediaDevices.enumerateDevices();

      // Strip audio output devices if the user can't do anything with them
      // anyway. Stripping them emulates behavior of browsers (FF < 116, Safari)
      // that don't support audio output selection.
      if (isAudioOutputSelectionDisallowed()) {
        raw = raw.filter((d) => d.kind !== 'audiooutput');
      }

      return {
        devices: raw.map((d) => {
          const jsonDevice = JSON.parse(JSON.stringify(d));
          // On RN we already return this "facing" field by default, we are just matching the behavior here
          // the possible values are "user" or "environment"
          if (
            !isReactNative() &&
            d.kind === 'videoinput' &&
            d.getCapabilities
          ) {
            const cap = d.getCapabilities();
            jsonDevice.facing =
              cap?.facingMode?.length >= 1 ? cap.facingMode[0] : undefined;
          }
          return jsonDevice;
        }),
      };
    }

    return new Promise((resolve) => {
      let k = (msg) => {
        resolve({ devices: msg.devices });
      };
      this.sendMessageToCallMachine(
        { action: DAILY_METHOD_ENUMERATE_DEVICES },
        k
      );
    });
  }

  sendAppMessage(data, to = '*') {
    methodOnlySupportedAfterJoin(this._callState, 'sendAppMessage()');
    if (JSON.stringify(data).length > this._maxAppMessageSize) {
      throw new Error(
        'Message data too large. Max size is ' + this._maxAppMessageSize
      );
    }
    this.sendMessageToCallMachine({ action: DAILY_METHOD_APP_MSG, data, to });
    return this;
  }

  addFakeParticipant(args) {
    methodNotSupportedInReactNative();
    methodOnlySupportedAfterJoin(this._callState, 'addFakeParticipant()');
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_ADD_FAKE_PARTICIPANT,
      ...args,
    });
    return this;
  }

  setShowNamesMode(mode) {
    methodOnlySupportedInPrebuilt(this._callObjectMode, 'setShowNamesMode()');
    methodNotSupportedInReactNative();
    if (mode && !(mode === 'always' || mode === 'never')) {
      console.error(
        'setShowNamesMode argument should be "always", "never", or false'
      );
      return this;
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_SHOW_NAMES,
      mode: mode,
    });
    return this;
  }

  setShowLocalVideo(show = true) {
    methodOnlySupportedInPrebuilt(this._callObjectMode, 'setShowLocalVideo()');
    methodNotSupportedInReactNative();
    methodOnlySupportedAfterJoin(this._callState, 'setShowLocalVideo()');
    if (typeof show !== 'boolean') {
      console.error('setShowLocalVideo only accepts a boolean value');
      return this;
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_SHOW_LOCAL_VIDEO,
      show,
    });
    this._showLocalVideo = show;
    return this;
  }

  showLocalVideo() {
    methodOnlySupportedInPrebuilt(this._callObjectMode, 'showLocalVideo()');
    methodNotSupportedInReactNative();
    return this._showLocalVideo;
  }

  setShowParticipantsBar(show = true) {
    methodOnlySupportedInPrebuilt(
      this._callObjectMode,
      'setShowParticipantsBar()'
    );
    methodNotSupportedInReactNative();
    methodOnlySupportedAfterJoin(this._callState, 'setShowParticipantsBar()');
    if (typeof show !== 'boolean') {
      console.error('setShowParticipantsBar only accepts a boolean value');
      return this;
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_SHOW_PARTICIPANTS_BAR,
      show,
    });
    this._showParticipantsBar = show;
    return this;
  }

  showParticipantsBar() {
    methodOnlySupportedInPrebuilt(
      this._callObjectMode,
      'showParticipantsBar()'
    );
    methodNotSupportedInReactNative();
    return this._showParticipantsBar;
  }

  customIntegrations() {
    methodNotSupportedInReactNative();
    methodOnlySupportedInPrebuilt(this._callObjectMode, 'customIntegrations()');
    return this._customIntegrations;
  }

  setCustomIntegrations(integrations) {
    methodNotSupportedInReactNative();
    methodOnlySupportedInPrebuilt(
      this._callObjectMode,
      'setCustomIntegrations()'
    );
    methodOnlySupportedAfterJoin(this._callState, 'setCustomIntegrations()');
    if (!validateCustomIntegrations(integrations)) {
      return this;
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_CUSTOM_INTEGRATIONS,
      integrations,
    });
    this._customIntegrations = integrations;
    return this;
  }

  startCustomIntegrations(ids) {
    methodNotSupportedInReactNative();
    methodOnlySupportedInPrebuilt(
      this._callObjectMode,
      'startCustomIntegrations()'
    );
    methodOnlySupportedAfterJoin(this._callState, 'startCustomIntegrations()');
    if (
      (Array.isArray(ids) && ids.some((id) => typeof id !== 'string')) ||
      (!Array.isArray(ids) && typeof ids !== 'string')
    ) {
      console.error('startCustomIntegrations() only accepts string | string[]');
      return this;
    }
    const _ids = typeof ids === 'string' ? [ids] : ids;
    const notFound = _ids.filter((id) => !(id in this._customIntegrations));
    if (notFound.length) {
      console.error(
        `Can't find custom integration(s): "${notFound.join(', ')}"`
      );
      return this;
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_START_CUSTOM_INTEGRATIONS,
      ids: _ids,
    });
    return this;
  }

  stopCustomIntegrations(ids) {
    methodNotSupportedInReactNative();
    methodOnlySupportedInPrebuilt(
      this._callObjectMode,
      'stopCustomIntegrations()'
    );
    methodOnlySupportedAfterJoin(this._callState, 'stopCustomIntegrations()');
    if (
      (Array.isArray(ids) && ids.some((id) => typeof id !== 'string')) ||
      (!Array.isArray(ids) && typeof ids !== 'string')
    ) {
      console.error('stopCustomIntegrations() only accepts string | string[]');
      return this;
    }
    const _ids = typeof ids === 'string' ? [ids] : ids;
    const notFound = _ids.filter((id) => !(id in this._customIntegrations));
    if (notFound.length) {
      console.error(
        `Can't find custom integration(s): "${notFound.join(', ')}"`
      );
      return this;
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_STOP_CUSTOM_INTEGRATIONS,
      ids: _ids,
    });
    return this;
  }

  customTrayButtons() {
    methodOnlySupportedInPrebuilt(this._callObjectMode, 'customTrayButtons()');
    methodNotSupportedInReactNative();
    return this._customTrayButtons;
  }

  updateCustomTrayButtons(btns) {
    methodOnlySupportedInPrebuilt(
      this._callObjectMode,
      'updateCustomTrayButtons()'
    );
    methodNotSupportedInReactNative();
    methodOnlySupportedAfterJoin(this._callState, 'updateCustomTrayButtons()');
    if (!validateCustomTrayButtons(btns)) {
      console.error(
        `updateCustomTrayButtons only accepts a dictionary of the type ${JSON.stringify(
          customTrayButtonsType
        )}`
      );
      return this;
    }
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_UPDATE_CUSTOM_TRAY_BUTTONS,
      btns,
    });
    this._customTrayButtons = btns;
    return this;
  }

  theme() {
    methodOnlySupportedInPrebuilt(this._callObjectMode, 'theme()');
    return this.properties.theme;
  }

  setTheme(theme) {
    methodOnlySupportedInPrebuilt(this._callObjectMode, 'setTheme()');
    return new Promise((resolve, reject) => {
      try {
        this.validateProperties({
          theme,
        });
        this.properties.theme = {
          ...theme,
        };
        // Send message to Prebuilt UI Iframe driver
        this.sendMessageToCallMachine({
          action: DAILY_METHOD_SET_THEME,
          theme: this.properties.theme,
        });
        /**
         * For simplicity, emitting theme-updated here rather than
         * listening for it from Prebuilt & re-emitting it, since:
         * - we've fully validated the theme, so there's no risk of it not being applied
         * - we set `this.properties.theme` first, so in a customer's `theme-updated`
         *   handler, a call to `theme()` will return the latest value
         * - this method is the only way `theme-updated` can change
         */
        try {
          this.emitDailyJSEvent({
            action: DAILY_EVENT_THEME_UPDATED,
            theme: this.properties.theme,
          });
        } catch (e) {
          console.log("could not emit 'theme-updated'", e);
        }
        resolve(this.properties.theme);
      } catch (e) {
        reject(e);
      }
    });
  }

  async requestFullscreen() {
    methodNotSupportedInReactNative();
    if (
      !this._iframe ||
      document.fullscreenElement ||
      !isFullscreenSupported()
    ) {
      return;
    }
    try {
      (await this._iframe.requestFullscreen)
        ? this._iframe.requestFullscreen()
        : this._iframe.webkitRequestFullscreen();
    } catch (e) {
      console.log('could not make video call fullscreen', e);
    }
  }

  exitFullscreen() {
    methodNotSupportedInReactNative();
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (document.webkitFullscreenElement) {
      document.webkitExitFullscreen();
    }
  }

  async getSidebarView() {
    if (this._callObjectMode) {
      console.error('getSidebarView is not available in callObject mode');
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      let k = (msg) => {
        resolve(msg.view);
      };
      this.sendMessageToCallMachine(
        { action: DAILY_METHOD_GET_SIDEBAR_VIEW },
        k
      );
    });
  }

  setSidebarView(view) {
    if (this._callObjectMode) {
      console.error('setSidebarView is not available in callObject mode');
      return this;
    }
    // Send message to Prebuilt UI Iframe driver
    this.sendMessageToCallMachine({
      action: DAILY_METHOD_SET_SIDEBAR_VIEW,
      view: view,
    });
    return this;
  }

  async room({ includeRoomConfigDefaults = true } = {}) {
    // The call machine bundle is loaded and it's already given us an access
    // state (which is based on room info), so we know it can be queried for
    // room info.
    if (
      this._accessState.access !== DAILY_ACCESS_UNKNOWN &&
      !this.needsLoad()
    ) {
      // We've succesfully join()ed or preAuth()ed, so we should have room info.
      return new Promise((resolve) => {
        let k = (msg) => {
          delete msg.action;
          delete msg.callbackStamp;
          resolve(msg);
        };
        this.sendMessageToCallMachine(
          { action: DAILY_METHOD_ROOM, includeRoomConfigDefaults },
          k
        );
      });
    } else {
      // Return the URL of the room we'll be in if/when we successfully join(),
      // since we have no other room info to show yet.
      if (this.properties.url) {
        // NOTE: technically this should be called "roomUrlPendingJoinOrPreauth"
        // to indicate that *either* a join() or a preAuth() will allow you to
        // access room info, but preAuth() was added later and this name was
        // preserved to maintain backward compatibility: if a consumer hasn't
        // updated their app to use preAuth(), they'll be none the wiser.
        return { roomUrlPendingJoin: this.properties.url };
      }
      return null;
    }
  }

  async geo() {
    console.error(
      'The geo() function is no longer supported. Geographical decisions now depend upon domain and room settings.'
    );
    return { current: '' };
  }

  async setNetworkTopology(opts) {
    methodNotSupportedInReactNative();
    methodOnlySupportedAfterJoin(this._callState, 'setNetworkTopology()');
    if (opts?.topology !== 'sfu') {
      const error =
        "setNetworkTopology() only accepts { topology: 'sfu' }. To keep calls peer-to-peer while they're small, set the room's enable_adaptive_simulcast property to false and its sfu_switchover property to the largest number of participants that should stay peer-to-peer.";
      console.error(error);
      throw { error };
    }
    return new Promise((resolve, reject) => {
      let k = (msg) => {
        if (msg.error) {
          reject({ error: msg.error });
        } else {
          resolve({ workerId: msg.workerId });
        }
      };
      this.sendMessageToCallMachine(
        { action: DAILY_METHOD_SET_NETWORK_TOPOLOGY, opts },
        k
      );
    });
  }

  async getNetworkTopology() {
    return new Promise((resolve, reject) => {
      if (this.needsLoad()) {
        resolve({ topology: 'none' });
      }
      let k = (msg) => {
        if (msg.error) {
          reject({ error: msg.error });
        } else {
          resolve({ topology: msg.topology });
        }
      };
      this.sendMessageToCallMachine(
        { action: DAILY_METHOD_GET_NETWORK_TOPOLOGY },
        k
      );
    });
  }

  setPlayNewParticipantSound(arg) {
    methodNotSupportedInReactNative();
    if (!(typeof arg === 'number' || arg === true || arg === false)) {
      throw new Error(
        `argument to setShouldPlayNewParticipantSound should be true, false, or a number, but is ${arg}`
      );
    }
    this.sendMessageToCallMachine({ action: DAILY_METHOD_SET_PLAY_DING, arg });
  }

  on(eventName, k) {
    return EventEmitter.prototype.on.call(this, eventName, k);
  }

  // todo: once is almost certainly implemented incorrectly. read the
  // EventEmitter source to figure out how to do this properly. since
  // overriding on/off/once are optimizations, anyway, we won't worry
  // about it right now.
  once(eventName, k) {
    return EventEmitter.prototype.once.call(this, eventName, k);
  }

  off(eventName, k) {
    return EventEmitter.prototype.off.call(this, eventName, k);
  }

  //
  // internal methods
  //

  validateProperties(properties) {
    if (properties?.dailyConfig?.userMediaAudioConstraints) {
      if (!isReactNative()) {
        console.warn(
          'userMediaAudioConstraints is deprecated. You can override ' +
            'constraints with inputSettings.audio.settings, found in ' +
            'DailyCallOptions.'
        );
      }
      const inputSettings = properties.inputSettings || {};
      inputSettings.audio = properties.inputSettings?.audio || {};
      inputSettings.audio.settings =
        properties.inputSettings?.audio?.settings || {};
      inputSettings.audio.settings = {
        ...inputSettings.audio.settings,
        ...properties.dailyConfig.userMediaAudioConstraints,
      };
      properties.inputSettings = inputSettings;
      delete properties.dailyConfig.userMediaAudioConstraints;
    }
    if (properties?.dailyConfig?.userMediaVideoConstraints) {
      if (!isReactNative()) {
        console.warn(
          'userMediaVideoConstraints is deprecated. You can override ' +
            'constraints with inputSettings.video.settings, found in ' +
            'DailyCallOptions.'
        );
      }
      const inputSettings = properties.inputSettings || {};
      inputSettings.video = properties.inputSettings?.video || {};
      inputSettings.video.settings =
        properties.inputSettings?.video?.settings || {};
      inputSettings.video.settings = {
        ...inputSettings.video.settings,
        ...properties.dailyConfig.userMediaVideoConstraints,
      };
      properties.inputSettings = inputSettings;
      delete properties.dailyConfig.userMediaVideoConstraints;
    }
    for (var k in properties) {
      if (!FRAME_PROPS[k]) {
        console.warn(`Ignoring unrecognized property '${k}'`);
        delete properties[k];
        continue;
      }
      if (
        FRAME_PROPS[k].validate &&
        !FRAME_PROPS[k].validate(properties[k], this)
      ) {
        throw new Error(`property '${k}': ${FRAME_PROPS[k].help}`);
      }
    }
  }

  assembleMeetingUrl() {
    // handle case of url with query string and without
    let props = {
        ...this.properties,
        emb: this.callClientId,
        embHref: encodeURIComponent(window.location.href),
        proxy: this.properties.dailyConfig?.proxyUrl
          ? encodeURIComponent(this.properties.dailyConfig?.proxyUrl)
          : undefined,
      },
      firstSep = props.url.match(/\?/) ? '&' : '?',
      url = props.url,
      urlProps = Object.keys(FRAME_PROPS).filter(
        (p) => FRAME_PROPS[p].queryString && props[p] !== undefined
      );
    let newQueryString = urlProps
      .map((p) => `${FRAME_PROPS[p].queryString}=${props[p]}`)
      .join('&');
    return url + firstSep + newQueryString;
  }

  // Note that even if the below method returns true, load() may decide that
  // there's nothing more to do (e.g. in the case that the call object has
  // already been loaded once) and simply carry out the appropriate meeting
  // state transition.
  needsLoad() {
    // NOTE: The *only* reason DAILY_STATE_LOADING is here is to preserve a bug
    // that I (@kompfner) am a bit hesitant to fix until more time can be
    // dedicated to doing the *right* fix. If we're in DAILY_STATE_LOADING, we
    // probably *shouldn't* let you trigger another load() and get into a weird
    // state, but this has been long-standing behavior. The alternative would mean
    // that, if load() failed silently for some reason, you couldn't re-trigger it
    // since we'd be stuck in the DAILY_STATE_LOADING state.
    return [
      DAILY_STATE_NEW,
      DAILY_STATE_LOADING,
      DAILY_STATE_LEFT,
      DAILY_STATE_ERROR,
    ].includes(this._callState);
  }

  sendMessageToCallMachine(message, callback) {
    if (this._destroyed) {
      this._logUseAfterDestroy();
      if (this.strictMode) {
        throw new Error('Use after destroy');
      }
    }
    this._messageChannel.sendMessageToCallMachine(
      message,
      callback,
      this.callClientId,
      this._iframe
    );
  }

  ///
  /// The below *packagedMessage* methods facilitate wiring up a DailyIframe
  /// instance as a remote driver of another DailyIframe instance, like in the
  /// new prebuilt UI case, where an "outer" callFrame controls an "inner"
  /// callObject through an intermediate iframed app.
  ///

  forwardPackagedMessageToCallMachine(msg) {
    this._messageChannel.forwardPackagedMessageToCallMachine(
      msg,
      this._iframe,
      this.callClientId
    );
  }

  addListenerForPackagedMessagesFromCallMachine(listener) {
    return this._messageChannel.addListenerForPackagedMessagesFromCallMachine(
      listener,
      this.callClientId
    );
  }

  removeListenerForPackagedMessagesFromCallMachine(listenerId) {
    this._messageChannel.removeListenerForPackagedMessagesFromCallMachine(
      listenerId
    );
  }

  handleMessageFromCallMachine(msg) {
    switch (msg.action) {
      case DAILY_EVENT_IFRAME_READY_FOR_LAUNCH_CONFIG:
        this.sendMessageToCallMachine({
          action: DAILY_EVENT_IFRAME_LAUNCH_CONFIG,
          ...this.properties,
        });
        break;
      case DAILY_EVENT_CALL_MACHINE_INITIALIZED: {
        this._callMachineInitialized = true;
        const resolvedBaseDomain = getResolvedBaseDomain();
        const logMsg = {
          action: DAILY_METHOD_TRANSMIT_LOG,
          level: 'log',
          code: 1011,
          stats: {
            event: 'bundle load',
            time: this._bundleLoadTime === 'no-op' ? 0 : this._bundleLoadTime,
            preLoaded: this._bundleLoadTime === 'no-op',
            // Reflect the base domain the bundle actually loaded from (not
            // always daily.co) so this matches resolvedBaseDomain below.
            // callObjectBundleUrl defaults to the resolved base domain.
            url: callObjectBundleUrl(this.properties.dailyConfig),
            // Which base domain the bundle actually loaded from, and whether we
            // had to fail off daily.co. Fleet-wide signal for .co TLD DNS
            // outages (ENG-9038/ENG-9040).
            resolvedBaseDomain,
            failedOver:
              resolvedBaseDomain != null && resolvedBaseDomain !== 'daily.co',
          },
        };
        this.sendMessageToCallMachine(logMsg);
        // if a duplicate instance was detected before initialization
        // we need to send up the log now.
        this._delayDuplicateInstanceLog && this._logDuplicateInstanceAttempt();
        break;
      }
      case DAILY_EVENT_LOADED:
        if (this._loadedCallback) {
          this._loadedCallback();
          this._loadedCallback = null;
        }
        this.emitDailyJSEvent(msg);
        break;
      case DAILY_EVENT_JOINED_MEETING:
        {
          let msgForEvent = { ...msg };
          delete msgForEvent.internal;
          this._maxAppMessageSize =
            msg.internal?._maxAppMessageSize || MAX_APP_MSG_SIZE;
          if (this._joinedCallback) {
            this._joinedCallback(msg.participants);
            this._joinedCallback = null;
          }
          this.emitDailyJSEvent(msgForEvent);
        }
        break;
      case DAILY_EVENT_PARTICIPANT_JOINED:
      case DAILY_EVENT_PARTICIPANT_UPDATED:
        if (this._callState === DAILY_STATE_LEFT) {
          return;
        }
        if (msg.participant && msg.participant.session_id) {
          let id = msg.participant.local ? 'local' : msg.participant.session_id;
          if (this._callObjectMode) {
            const store = this._callMachine().store;
            Participant.addTracks(msg.participant, store);
            Participant.addCustomTracks(msg.participant, store);
            Participant.addLegacyTracks(
              msg.participant,
              this._participants[id],
              store
            );
          }

          try {
            // track events
            this.maybeParticipantTracksStopped(
              this._participants[id],
              msg.participant
            );
            this.maybeParticipantTracksStarted(
              this._participants[id],
              msg.participant
            );

            // recording events
            this.maybeEventRecordingStopped(
              this._participants[id],
              msg.participant
            );
            this.maybeEventRecordingStarted(
              this._participants[id],
              msg.participant
            );
          } catch (e) {
            console.error('track events error', e);
          }
          // participant joined/updated events
          if (
            !this.compareEqualForParticipantUpdateEvent(
              msg.participant,
              this._participants[id]
            )
          ) {
            this._participants[id] = { ...msg.participant };
            this.toggleParticipantAudioBasedOnNativeAudioFocus();
            this.emitDailyJSEvent(msg);
          }
        }
        break;
      case DAILY_EVENT_PARTICIPANT_LEFT:
        if (msg.participant && msg.participant.session_id) {
          // track events
          let prevP = this._participants[msg.participant.session_id];
          if (prevP) {
            this.maybeParticipantTracksStopped(prevP, null);
          }
          // delete from local cach
          delete this._participants[msg.participant.session_id];
          this.emitDailyJSEvent(msg);
        }
        break;
      case DAILY_EVENT_PARTICIPANT_COUNTS_UPDATED:
        if (!dequal(this._participantCounts, msg.participantCounts)) {
          this._participantCounts = msg.participantCounts;
          this.emitDailyJSEvent(msg);
        }
        break;
      case DAILY_EVENT_ACCESS_STATE_UPDATED: {
        let newAccessState = {
          access: msg.access,
        };
        if (msg.awaitingAccess) {
          newAccessState.awaitingAccess = msg.awaitingAccess;
        }
        if (!dequal(this._accessState, newAccessState)) {
          this._accessState = newAccessState;
          this.emitDailyJSEvent(msg);
        }
        break;
      }
      case DAILY_EVENT_MEETING_SESSION_SUMMARY_UPDATED:
        if (msg.meetingSession) {
          this._meetingSessionSummary = msg.meetingSession;
          this.emitDailyJSEvent(msg);
          // send deprecated backwards-compatible event
          const msg_cp = {
            ...msg,
            action: 'meeting-session-updated',
          };
          this.emitDailyJSEvent(msg_cp);
        }
        break;
      case DAILY_EVENT_ERROR:
        this._handleFatalError(msg);
        break;
      case DAILY_EVENT_LEFT_MEETING:
        // if we've left due to error, the error msg should have
        // already been handled and we do not want to override
        // the state.
        if (this._callState !== DAILY_STATE_ERROR) {
          this._updateCallState(DAILY_STATE_LEFT);
        }
        this.resetMeetingDependentVars();
        if (this._resolveLeave) {
          this._resolveLeave();
          this._resolveLeave = null;
        }
        this.emitDailyJSEvent(msg);
        break;
      case DAILY_EVENT_SELECTED_DEVICES_UPDATED:
        if (msg.devices) {
          this.emitDailyJSEvent(msg);
        }
        break;
      case DAILY_EVENT_NETWORK_QUALITY_CHANGE:
        {
          const { state, threshold, quality } = msg;
          const networkState = state.state;
          const networkStateReasons = state.reasons;
          if (
            networkState !== this._network.networkState ||
            !dequal(networkStateReasons, this._network.networkStateReasons) ||
            threshold !== this._network.threshold ||
            quality !== this._network.quality
          ) {
            this._network.networkState = networkState;
            this._network.networkStateReasons = networkStateReasons;
            this._network.quality = quality;
            this._network.threshold = threshold;
            msg.networkState = networkState;
            if (networkStateReasons.length) {
              msg.networkStateReasons = networkStateReasons;
            }
            delete msg.state;
            this.emitDailyJSEvent(msg);
          }
        }
        break;
      case DAILY_EVENT_CPU_LOAD_CHANGE:
        {
          if (msg && msg.cpuLoadState) {
            this.emitDailyJSEvent(msg);
          }
        }
        break;
      case DAILY_EVENT_FACE_COUNTS_UPDATED:
        {
          if (msg && msg.faceCounts !== undefined) {
            this.emitDailyJSEvent(msg);
          }
        }
        break;
      case DAILY_EVENT_ACTIVE_SPEAKER_CHANGE:
        {
          let { activeSpeaker } = msg;
          if (this._activeSpeaker.peerId !== activeSpeaker.peerId) {
            this._activeSpeaker.peerId = activeSpeaker.peerId;
            this.emitDailyJSEvent({
              action: msg.action,
              activeSpeaker: this._activeSpeaker,
            });
          }
        }
        break;
      case DAILY_EVENT_SHOW_LOCAL_VIDEO_CHANGED:
        {
          if (this._callObjectMode) return;
          const { show } = msg;
          this._showLocalVideo = show;
          this.emitDailyJSEvent({
            action: msg.action,
            show,
          });
        }
        break;
      case DAILY_EVENT_ACTIVE_SPEAKER_MODE_CHANGE:
        {
          const { enabled } = msg;
          if (this._activeSpeakerMode !== enabled) {
            this._activeSpeakerMode = enabled;
            this.emitDailyJSEvent({
              action: msg.action,
              enabled: this._activeSpeakerMode,
            });
          }
        }
        break;
      case DAILY_EVENT_WAITING_PARTICIPANT_ADDED:
      case DAILY_EVENT_WAITING_PARTICIPANT_UPDATED:
      case DAILY_EVENT_WAITING_PARTICIPANT_REMOVED:
        this._waitingParticipants = msg.allWaitingParticipants;
        this.emitDailyJSEvent({
          action: msg.action,
          participant: msg.participant,
        });
        break;
      case DAILY_EVENT_RECEIVE_SETTINGS_UPDATED:
        // NOTE: doing equality check here rather than before sending message in
        // the first place from call machine, to simplify handling initial
        // receive settings
        if (!dequal(this._receiveSettings, msg.receiveSettings)) {
          this._receiveSettings = msg.receiveSettings;
          this.emitDailyJSEvent({
            action: msg.action,
            receiveSettings: msg.receiveSettings,
          });
        }
        break;
      case DAILY_EVENT_INPUT_SETTINGS_UPDATED:
        // NOTE: doing equality check here rather than before sending message in
        // the first place from call machine, to simplify handling initial
        // input settings
        this._maybeUpdateInputSettings(msg.inputSettings);
        break;
      case DAILY_EVENT_SEND_SETTINGS_UPDATED:
        {
          if (!dequal(this._sendSettings, msg.sendSettings)) {
            this._sendSettings = msg.sendSettings;
            this._preloadCache.sendSettings = null; // clear cache, if any
            this.emitDailyJSEvent({
              action: msg.action,
              sendSettings: msg.sendSettings,
            });
          }
        }
        break;
      case DAILY_EVENT_LOCAL_AUDIO_LEVEL:
        {
          this._localAudioLevel = msg.audioLevel;
          this._preloadCache.localAudioLevelObserver = null; // clear cache, if any
          this.emitDailyJSEvent(msg);
        }
        break;
      case DAILY_EVENT_REMOTE_PARTICIPANTS_AUDIO_LEVEL:
        {
          this._remoteParticipantsAudioLevel = msg.participantsAudioLevel;
          this._preloadCache.remoteParticipantsAudioLevelObserver = null; // clear cache, if any
          this.emitDailyJSEvent(msg);
        }
        break;
      case DAILY_EVENT_REMOTE_MEDIA_PLAYER_STARTED:
        {
          let participantId = msg.session_id;
          this._rmpPlayerState[participantId] = msg.playerState;
          this.emitDailyJSEvent(msg);
        }
        break;

      case DAILY_EVENT_REMOTE_MEDIA_PLAYER_STOPPED:
        delete this._rmpPlayerState[msg.session_id];
        this.emitDailyJSEvent(msg);
        break;

      case DAILY_EVENT_REMOTE_MEDIA_PLAYER_UPDATED:
        {
          let participantId = msg.session_id;
          let rmpPlayerState = this._rmpPlayerState[participantId];
          if (
            !rmpPlayerState ||
            !this.compareEqualForRMPUpdateEvent(
              rmpPlayerState,
              msg.remoteMediaPlayerState
            )
          ) {
            this._rmpPlayerState[participantId] = msg.remoteMediaPlayerState;
            this.emitDailyJSEvent(msg);
          }
        }
        break;
      case DAILY_EVENT_CUSTOM_BUTTON_CLICK:
        this.emitDailyJSEvent(msg);
        break;
      case DAILY_EVENT_SIDEBAR_VIEW_CHANGED:
        this.emitDailyJSEvent(msg);
        break;
      case DAILY_EVENT_BREAKOUT_SESSION_STARTED:
      case DAILY_EVENT_BREAKOUT_SESSION_STOPPED:
        this.emitDailyJSEvent(msg);
        break;
      case DAILY_EVENT_PICTURE_IN_PICTURE_STARTED:
        this.emitDailyJSEvent(msg);
        break;
      case DAILY_EVENT_PICTURE_IN_PICTURE_STOPPED:
        this.emitDailyJSEvent(msg);
        break;
      case DAILY_EVENT_MEETING_SESSION_STATE_UPDATED: {
        const topologyChanged =
          this._meetingSessionState.topology !==
          (msg.meetingSessionState && msg.meetingSessionState.topology);

        // Update meeting session state
        this._meetingSessionState = maybeStripDataFromMeetingSessionState(
          msg.meetingSessionState,
          this._callObjectMode
        );

        // In prebuilt mode, since we strip data, only emit if topology changed
        // (In call object mode blindly emit to avoid expensive deep equality
        // check; we're trusting call machine to only send us a message when
        // things have actually changed).
        if (this._callObjectMode || topologyChanged) {
          this.emitDailyJSEvent(msg);
        }
        break;
      }
      case DAILY_EVENT_LOCAL_SCREEN_SHARE_STARTED:
        this._isScreenSharing = true;
        this.emitDailyJSEvent(msg);
        break;
      case DAILY_EVENT_LOCAL_SCREEN_SHARE_STOPPED:
      case DAILY_EVENT_LOCAL_SCREEN_SHARE_CANCELED:
        this._isScreenSharing = false;
        this.emitDailyJSEvent(msg);
        break;
      case DAILY_EVENT_RECORDING_STARTED:
      case DAILY_EVENT_RECORDING_STOPPED:
      case DAILY_EVENT_RECORDING_STATS:
      case DAILY_EVENT_RECORDING_ERROR:
      case DAILY_EVENT_RECORDING_UPLOAD_COMPLETED:
      case DAILY_EVENT_TRANSCRIPTION_STARTED:
      case DAILY_EVENT_TRANSCRIPTION_STOPPED:
      case DAILY_EVENT_TRANSCRIPTION_ERROR:
      case DAILY_EVENT_STARTED_CAMERA:
      case DAILY_EVENT_CAMERA_ERROR:
      case DAILY_EVENT_APP_MSG:
      case DAILY_EVENT_TRANSCRIPTION_MSG:
      case DAILY_EVENT_TEST_COMPLETED:
      case DAILY_EVENT_NETWORK_CONNECTION:
      case DAILY_EVENT_RECORDING_DATA:
      case DAILY_EVENT_LIVE_STREAMING_STARTED:
      case DAILY_EVENT_LIVE_STREAMING_UPDATED:
      case DAILY_EVENT_LIVE_STREAMING_STOPPED:
      case DAILY_EVENT_LIVE_STREAMING_ERROR:
      case DAILY_EVENT_NONFATAL_ERROR:
      case DAILY_EVENT_LANG_UPDATED:
      case DAILY_EVENT_DIALIN_READY:
      case DAILY_EVENT_DIALIN_CONNECTED:
      case DAILY_EVENT_DIALIN_ERROR:
      case DAILY_EVENT_DIALIN_STOPPED:
      case DAILY_EVENT_DIALIN_WARNING:
      case DAILY_EVENT_DIALOUT_CONNECTED:
      case DAILY_EVENT_DTMF_EVENT:
      case DAILY_EVENT_DIALOUT_ANSWERED:
      case DAILY_EVENT_DIALOUT_ERROR:
      case DAILY_EVENT_DIALOUT_STOPPED:
      case DAILY_EVENT_DIALOUT_WARNING:
        this.emitDailyJSEvent(msg);
        break;
      case DAILY_REQUEST_FULLSCREEN:
        void this.requestFullscreen();
        break;
      case DAILY_EXIT_FULLSCREEN:
        this.exitFullscreen();
        break;
      default: // no op
    }
  }

  maybeEventRecordingStopped(prevP, thisP) {
    const key = 'record';
    if (!prevP) {
      return;
    }
    if (!thisP.local && thisP[key] === false && prevP[key] !== thisP[key]) {
      this.emitDailyJSEvent({ action: DAILY_EVENT_RECORDING_STOPPED });
    }
  }

  maybeEventRecordingStarted(prevP, thisP) {
    const key = 'record';
    if (!prevP) {
      return;
    }
    if (!thisP.local && thisP[key] === true && prevP[key] !== thisP[key]) {
      this.emitDailyJSEvent({ action: DAILY_EVENT_RECORDING_STARTED });
    }
  }

  _trackStatePlayable(trackInfo) {
    return !!(trackInfo && trackInfo.state === DAILY_TRACK_STATE_PLAYABLE);
  }
  _trackChanged(prevTrack, thisTrack) {
    return !!(prevTrack?.id !== thisTrack?.id);
  }

  maybeEventTrackStopped(type, prevP, thisP) {
    const prevTrackInfo = prevP?.tracks[type] ?? null;
    const thisTrackInfo = thisP?.tracks[type] ?? null;
    const prevTrack = prevTrackInfo?.track;
    if (!prevTrack) return;

    const previouslyPlayable = this._trackStatePlayable(prevTrackInfo);
    const nowPlayable = this._trackStatePlayable(thisTrackInfo);
    const trackChanged = this._trackChanged(prevTrack, thisTrackInfo?.track);

    if (previouslyPlayable) {
      if (!nowPlayable || trackChanged) {
        this.emitDailyJSEvent({
          action: DAILY_EVENT_TRACK_STOPPED,
          track: prevTrack,
          participant: thisP ?? prevP,
          type,
        });
      }
    }
  }

  maybeEventTrackStarted(type, prevP, thisP) {
    const prevTrackInfo = prevP?.tracks[type] ?? null;
    const thisTrackInfo = thisP?.tracks[type] ?? null;
    const thisTrack = thisTrackInfo?.track;
    if (!thisTrack) return;

    const previouslyPlayable = this._trackStatePlayable(prevTrackInfo);
    const nowPlayable = this._trackStatePlayable(thisTrackInfo);
    const trackChanged = this._trackChanged(prevTrackInfo?.track, thisTrack);

    if (nowPlayable) {
      if (!previouslyPlayable || trackChanged) {
        this.emitDailyJSEvent({
          action: DAILY_EVENT_TRACK_STARTED,
          track: thisTrack,
          participant: thisP,
          type,
        });
      }
    }
  }

  maybeParticipantTracksStopped(prevP, thisP) {
    if (!prevP) {
      return;
    }
    for (const trackKey in prevP.tracks) {
      this.maybeEventTrackStopped(trackKey, prevP, thisP);
    }
  }

  maybeParticipantTracksStarted(prevP, thisP) {
    if (!thisP) {
      return;
    }
    for (const trackKey in thisP.tracks) {
      this.maybeEventTrackStarted(trackKey, prevP, thisP);
    }
  }

  compareEqualForRMPUpdateEvent(a, b) {
    if (a.state === b.state && a.settings?.volume === b.settings?.volume) {
      return true;
    }
    return false;
  }

  emitDailyJSEvent(msg) {
    {
      try {
        msg.callClientId = this.callClientId;
        this.emit(msg.action, msg);
      } catch (e) {
        console.log('could not emit', msg, e);
      }
    }
  }

  compareEqualForParticipantUpdateEvent(a, b) {
    if (!dequal(a, b)) {
      return false;
    }
    if (
      a.videoTrack &&
      b.videoTrack &&
      (a.videoTrack.id !== b.videoTrack.id ||
        a.videoTrack.muted !== b.videoTrack.muted ||
        a.videoTrack.enabled !== b.videoTrack.enabled)
    ) {
      return false;
    }
    if (
      a.audioTrack &&
      b.audioTrack &&
      (a.audioTrack.id !== b.audioTrack.id ||
        a.audioTrack.muted !== b.audioTrack.muted ||
        a.audioTrack.enabled !== b.audioTrack.enabled)
    ) {
      return false;
    }
    return true;
  }

  nativeUtils() {
    if (!isReactNative()) {
      return null;
    }
    if (typeof DailyNativeUtils === 'undefined') {
      console.warn(
        'in React Native, DailyNativeUtils is expected to be available'
      );
      return null;
    }
    return DailyNativeUtils;
  }

  updateIsPreparingToJoin(isPreparingToJoin) {
    this._updateCallState(this._callState, isPreparingToJoin);
  }

  _updateCallState(callState, isPreparingToJoin = this._isPreparingToJoin) {
    // If state hasn't changed, bail
    if (
      callState === this._callState &&
      isPreparingToJoin === this._isPreparingToJoin
    ) {
      return;
    }

    // Update state
    const oldMeetingState = this._callState;
    const oldIsPreparingToJoin = this._isPreparingToJoin;
    this._callState = callState;
    this._isPreparingToJoin = isPreparingToJoin;

    // Only shows the notification in case we have already joined the call.
    const showAndroidNotification = this._callState === DAILY_STATE_JOINED;
    this.updateShowAndroidOngoingMeetingNotification(showAndroidNotification);

    // Update state side-effects (which, for now, all depend on whether
    // _isCallPendingOrOngoing)
    const oldIsMeetingPendingOrOngoing = _isCallPendingOrOngoing(
      oldMeetingState,
      oldIsPreparingToJoin
    );
    const curCallPendingOrOngoing = _isCallPendingOrOngoing(
      this._callState,
      this._isPreparingToJoin
    );
    if (oldIsMeetingPendingOrOngoing === curCallPendingOrOngoing) {
      return;
    }
    this.updateKeepDeviceAwake(curCallPendingOrOngoing);
    this.updateDeviceAudioMode(curCallPendingOrOngoing);

    this.updateNoOpRecordingEnsuringBackgroundContinuity(
      curCallPendingOrOngoing
    );
  }

  // Shared fatal-error handler. Called both by the DAILY_EVENT_ERROR message
  // handler (error signalled from inside the iframe/call machine) and by the
  // iframe load exhaustion path (all domain candidates timed out). The caller
  // is responsible for showing a fallback UI (e.g. setting srcdoc) when
  // preserveIframe is true.
  _handleFatalError(msg) {
    if (this._iframe && !msg.preserveIframe) {
      this._iframe.src = '';
    }
    this._updateCallState(DAILY_STATE_ERROR);
    this.resetMeetingDependentVars();
    if (this._loadedCallback) {
      this._loadedCallback(msg.errorMsg);
      this._loadedCallback = null;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let { preserveIframe, ...event } = msg;
    if (typeof event?.error?.details === 'string') {
      event.error.details = JSON.parse(event.error.details);
    }
    this._maybeSendToSentry(msg);
    if (this._joinedCallback) {
      this._joinedCallback(null, event);
      this._joinedCallback = null;
    }
    this.emitDailyJSEvent(event);
  }

  // To be invoked this when leaving or erroring out of a meeting.
  // NOTE (Paul, 2021-01-07): this could probably be expanded to reset *all*
  // meeting-dependent vars, but starting with this targeted small set which
  // were being reset properly on leave() but not when leaving via prebuilt ui.
  resetMeetingDependentVars() {
    this._participants = {};
    this._participantCounts = EMPTY_PARTICIPANT_COUNTS;
    this._waitingParticipants = {};
    this._activeSpeaker = {};
    this._activeSpeakerMode = false;
    this._didPreAuth = false;
    this._accessState = { access: DAILY_ACCESS_UNKNOWN };
    this._finalSummaryOfPrevSession = this._meetingSessionSummary;
    this._meetingSessionSummary = {};
    this._meetingSessionState = maybeStripDataFromMeetingSessionState(
      DEFAULT_SESSION_STATE,
      this._callObjectMode
    );
    this._isScreenSharing = false;
    this._receiveSettings = {};
    this._inputSettings = undefined;
    this._sendSettings = {};
    this._localAudioLevel = 0;
    this._isLocalAudioLevelObserverRunning = false;
    this._remoteParticipantsAudioLevel = {};
    this._isRemoteParticipantsAudioLevelObserverRunning = false;
    this._maxAppMessageSize = MAX_APP_MSG_SIZE;
    this._callMachineInitialized = false;
    this._bundleLoadTime = undefined;
    resetPreloadCache(this._preloadCache);
  }

  updateKeepDeviceAwake(keepAwake) {
    if (!isReactNative()) {
      return;
    }
    this.nativeUtils().setKeepDeviceAwake(keepAwake, this.callClientId);
  }

  updateDeviceAudioMode(useInCallAudioMode) {
    if (
      !isReactNative() ||
      this.disableReactNativeAutoDeviceManagement('audio')
    ) {
      return;
    }
    const audioMode = useInCallAudioMode
      ? this._nativeInCallAudioMode
      : NATIVE_AUDIO_MODE_IDLE;
    this.nativeUtils().setAudioMode(audioMode);
  }

  // Note: notification properties can't be changed while it is ongoing
  updateShowAndroidOngoingMeetingNotification(showNotification) {
    // Check that we're React Native and that the Android-only method exists
    if (
      !(isReactNative() && this.nativeUtils().setShowOngoingMeetingNotification)
    ) {
      return;
    }
    // Use current this.properties to customize notification behavior
    let title, subtitle, iconName, disableForCustomOverride;
    if (
      this.properties.reactNativeConfig &&
      this.properties.reactNativeConfig.androidInCallNotification
    ) {
      ({ title, subtitle, iconName, disableForCustomOverride } =
        this.properties.reactNativeConfig.androidInCallNotification);
    }
    if (disableForCustomOverride) {
      showNotification = false;
    }
    this.nativeUtils().setShowOngoingMeetingNotification(
      showNotification,
      title,
      subtitle,
      iconName,
      this.callClientId
    );
  }

  // Whether to enable no-op audio recording to ensure continuity of the app
  // when backgrounded. Required in iOS to ensure we can finish joining when the
  // app is backgrounded before gUM is called, and to ensure that signaling
  // remains connected when we're in an empty room and our own cam and mic are
  // off.
  updateNoOpRecordingEnsuringBackgroundContinuity(enableNoOpRecording) {
    if (
      !(
        isReactNative() &&
        this.nativeUtils().enableNoOpRecordingEnsuringBackgroundContinuity
      )
    ) {
      return;
    }
    this.nativeUtils().enableNoOpRecordingEnsuringBackgroundContinuity(
      enableNoOpRecording
    );
  }

  startListeningForDeviceChanges = () => {
    addDeviceChangeListener(this.handleDeviceChange);
  };

  stopListeningForDeviceChanges = () => {
    removeDeviceChangeListener(this.handleDeviceChange);
  };

  handleDeviceChange = (newDevices) => {
    // First convert `newDevices` from an array of `MediaDeviceInfo`s to plain
    // JS objects, since that's what the user would get from a call to
    // `call.enumerateDevices()` (and that method is constrainted to returning
    // structured-clonable values due to the call machine message channel).
    newDevices = newDevices.map((d) => JSON.parse(JSON.stringify(d)));
    this.emitDailyJSEvent({
      action: DAILY_EVENT_AVAILABLE_DEVICES_UPDATED,
      availableDevices: newDevices,
    });
  };

  handleNativeAppStateChange = async (appState) => {
    if (appState === 'destroyed') {
      console.warn(
        'App has been destroyed before leaving the meeting. Cleaning up all the resources!'
      );
      await this.destroy();
      return;
    }
    let isActive = appState === 'active';
    // If automatic video device management is disabled, bail
    if (this.disableReactNativeAutoDeviceManagement('video')) {
      return;
    }
    if (isActive) {
      // If cam was unmuted before losing focus, unmute
      // (Note this is assumption is not perfect, since theoretically an app
      // could unmute while in the background, but it's decent for now)
      if (this.camUnmutedBeforeLosingNativeActiveState) {
        this.setLocalVideo(true);
      }
    } else {
      this.camUnmutedBeforeLosingNativeActiveState = this.localVideo();
      // Mute cam, but check first whether we have local video in the first
      // place: if we don't, we may still be in the gUM process, with the app
      // "inactive" simply because it's behind the permissions dialogs.
      if (this.camUnmutedBeforeLosingNativeActiveState) {
        this.setLocalVideo(false);
      }
    }
  };

  handleNativeAudioFocusChange = (hasFocus) => {
    // If automatic audio device management is disabled, bail
    if (this.disableReactNativeAutoDeviceManagement('audio')) {
      return;
    }
    this._hasNativeAudioFocus = hasFocus;
    // toggle participant audio if needed
    this.toggleParticipantAudioBasedOnNativeAudioFocus();
    // toggle mic mute if needed
    if (this._hasNativeAudioFocus) {
      // If mic was unmuted before losing focus, unmute
      // (Note this is assumption is not perfect, since theoretically an app
      // could unmute while in the background, but it's decent for now)
      if (this.micUnmutedBeforeLosingNativeAudioFocus) {
        this.setLocalAudio(true);
      }
    } else {
      this.micUnmutedBeforeLosingNativeAudioFocus = this.localAudio();
      this.setLocalAudio(false);
    }
  };

  handleNativeSystemScreenCaptureStop = () => {
    this.stopScreenShare();
  };

  toggleParticipantAudioBasedOnNativeAudioFocus() {
    if (!isReactNative()) {
      return;
    }
    // Need to access store directly since when participant muted their audio we
    // don't have access to their audio tracks in this._participants
    const state = this._callMachine()?.store?.getState();
    for (const streamId in state?.streams) {
      const streamData = state.streams[streamId];
      if (
        streamData &&
        streamData.pendingTrack &&
        streamData.pendingTrack.kind === 'audio'
      ) {
        streamData.pendingTrack.enabled = this._hasNativeAudioFocus;
      }
    }
  }

  // type must be either 'audio' or 'video'
  disableReactNativeAutoDeviceManagement(type) {
    return (
      this.properties.reactNativeConfig &&
      this.properties.reactNativeConfig.disableAutoDeviceManagement &&
      this.properties.reactNativeConfig.disableAutoDeviceManagement[type]
    );
  }

  absoluteUrl(url) {
    if ('undefined' === typeof url) {
      return undefined;
    }
    let a = document.createElement('a');
    a.href = url;
    return a.href;
  }

  sayHello() {
    const str = 'hello, world.';
    console.log(str);
    return str;
  }

  _logUseAfterDestroy() {
    // if we have any live call instance, send the log over the wire to land in l&t
    // any l&t attached to this window. it don't matter which :)
    const _firstCallInstance = Object.values(_callInstances)[0];
    if (!this.needsLoad()) {
      // once strictMode is always true, this block can go away because it
      // should be impossible for needsLoad to be false
      const logMsg = {
        action: DAILY_METHOD_TRANSMIT_LOG,
        level: 'error',
        code: this.strictMode ? 9995 : 9997,
      };
      this._messageChannel.sendMessageToCallMachine(
        logMsg,
        null,
        this.callClientId,
        this._iframe
      );
    } else if (_firstCallInstance && !_firstCallInstance.needsLoad()) {
      const logMsg = {
        action: DAILY_METHOD_TRANSMIT_LOG,
        level: 'error',
        code: this.strictMode ? 9995 : 9997,
      };
      _firstCallInstance.sendMessageToCallMachine(logMsg);
    } else if (!this.strictMode) {
      const errMsg =
        'You are are attempting to use a call instance that was previously ' +
        'destroyed, which is unsupported. Please remove `strictMode: false` ' +
        'from your constructor properties to enable strict mode to track ' +
        'down and fix this unsupported usage.';
      console.error(errMsg);
    }
  }

  _logDuplicateInstanceAttempt() {
    // we want to log the duplication to all instances
    for (const callInst of Object.values(_callInstances)) {
      if (callInst._callMachineInitialized) {
        callInst.sendMessageToCallMachine({
          action: DAILY_METHOD_TRANSMIT_LOG,
          level: 'warn',
          code: this.allowMultipleCallInstances ? 9993 : 9992,
        });
        callInst._delayDuplicateInstanceLog = false;
      } else {
        callInst._delayDuplicateInstanceLog = true;
      }
    }
  }

  _maybeSendToSentry(error) {
    if (error.error?.type) {
      const sentryErrors = [
        DAILY_FATAL_ERROR_CONNECTION,
        DAILY_FATAL_ERROR_EOL,
        DAILY_FATAL_ERROR_NO_ROOM,
      ];
      if (!sentryErrors.includes(error.error.type)) {
        return;
      }
      if (
        error.error.type === DAILY_FATAL_ERROR_NO_ROOM &&
        error.error.msg.includes('deleted')
      ) {
        // 'no-room' errors occur when you try to join a room that doesn't
        // exit as well as when a room is deleted out from under you. There's
        // no need to report the latter since those go to dashboard logs.
        return;
      }
    }
    const url = this.properties?.url ? new URL(this.properties.url) : undefined;
    let env = 'production';
    if (process.env.NODE_ENV === 'development') {
      env = 'development';
    } else if (url && url.host.includes('.staging.daily')) {
      env = 'staging';
    }

    // filter integrations that use the global variable
    const integrations = Sentry.getDefaultIntegrations({}).filter(
      (defaultIntegration) => {
        return !['BrowserApiErrors', 'Breadcrumbs', 'GlobalHandlers'].includes(
          defaultIntegration.name
        );
      }
    );
    const client = new Sentry.BrowserClient({
      dsn: __sentryDSN__,
      transport: Sentry.makeFetchTransport,
      stackParser: Sentry.defaultStackParser,
      integrations,
      environment: env,
    });

    const scope = new Sentry.Scope();
    scope.setClient(client);
    client.init();

    this._participants?.local?.session_id &&
      scope.setExtra('sessionId', this._participants.local.session_id);
    if (this.properties) {
      let properties = { ...this.properties };

      // remove PII
      properties.userName = properties.userName ? '[Filtered]' : undefined;
      properties.userData = properties.userData ? '[Filtered]' : undefined;
      properties.token = properties.token ? '[Filtered]' : undefined;
      scope.setExtra('properties', properties);
    }
    if (url) {
      let domain = url.searchParams.get('domain');
      if (!domain) {
        let match = url.host.match(/(.*?)\./);
        domain = (match && match[1]) || '';
      }
      domain && scope.setTag('domain', domain);
    }
    if (error.error) {
      scope.setTag('fatalErrorType', error.error.type);
      scope.setExtra('errorDetails', error.error.details);
      error.error.details?.uri &&
        scope.setTag('serverAddress', error.error.details.uri);
      error.error.details?.workerGroup &&
        scope.setTag('workerGroup', error.error.details.workerGroup);
      error.error.details?.geoGroup &&
        scope.setTag('geoGroup', error.error.details.geoGroup);
      error.error.details?.on &&
        scope.setTag('connectionAttempt', error.error.details.on);
      if (error.error.details?.bundleUrl) {
        scope.setTag('bundleUrl', error.error.details.bundleUrl);
        scope.setTag('bundleError', error.error.details.sourceError.type);
      }
    }
    scope.setTags({
      callMode: this._callObjectMode
        ? isReactNative()
          ? 'reactNative'
          : this.properties?.dailyConfig?.callMode?.includes('prebuilt')
          ? this.properties.dailyConfig.callMode
          : 'custom'
        : 'prebuilt-frame',
      version: DailyIframe.version(),
    });

    const msg = error.error?.msg || error.errorMsg;
    scope.captureException(new Error(msg));
  }

  _callMachine() {
    return window._daily?.instances?.[this.callClientId]?.callMachine;
  }

  _maybeUpdateInputSettings(inputSettings) {
    if (!dequal(this._inputSettings, inputSettings)) {
      const prevInputSettings = this._getInputSettings();
      this._inputSettings = inputSettings;
      const newInputSettings = this._getInputSettings();
      if (!dequal(prevInputSettings, newInputSettings)) {
        this.emitDailyJSEvent({
          action: DAILY_EVENT_INPUT_SETTINGS_UPDATED,
          inputSettings: newInputSettings,
        });
      }
    }
  }
}

// SIP videoSettings, shared by startDialOut (sipUri) and startDialIn. Mirrors the
// server's sipVideoSettingsSchema so bad input fails here, not on the SFU.
const SIP_VIDEO_SETTINGS_LIMITS = [
  ['fps', 30, ''],
  ['videoBitrate', 1000, ' kbps'],
];
// Output caps: landscape, or 9:16 for sip-portrait
const SIP_VIDEO_MAX_DIMS = { width: 1280, height: 720 };
const SIP_PORTRAIT_MAX_DIMS = { width: 720, height: 1280 };
const SIP_LAYOUT_MAX_PARTICIPANT_REFS = 50;
const SIP_VIDEO_LAYOUT_KEYS = {
  'sip-active': ['maxCamStreams', 'participants'],
  'sip-grid': ['maxCamStreams', 'participants'],
  'sip-single': ['videoParticipant', 'audioParticipant'],
  'sip-portrait': [
    'variant',
    'maxCamStreams',
    'participants',
    'mainParticipant',
    'insetParticipant',
  ],
};

function validateSipVideoSettings(videoSettings, videoEnabled, errPrefix) {
  if (videoSettings === undefined) {
    return;
  }
  if (typeof videoSettings !== 'object' || videoSettings === null) {
    throw new Error(`${errPrefix}: videoSettings must be an object`);
  }
  if (!videoEnabled) {
    throw new Error(
      `${errPrefix}: videoSettings provided but video is not enabled`
    );
  }
  const layout = videoSettings.layout;
  const dims =
    layout && layout.preset === 'sip-portrait'
      ? SIP_PORTRAIT_MAX_DIMS
      : SIP_VIDEO_MAX_DIMS;
  const limits = [
    ['width', dims.width, ''],
    ['height', dims.height, ''],
    ...SIP_VIDEO_SETTINGS_LIMITS,
  ];
  for (const [key, max, unit] of limits) {
    const value = videoSettings[key];
    if (value === undefined) {
      continue;
    }
    if (!Number.isInteger(value) || value <= 0) {
      throw new Error(
        `${errPrefix}: videoSettings.${key} must be a positive integer`
      );
    }
    if (value > max) {
      throw new Error(
        `${errPrefix}: videoSettings.${key} must be less than or equal to ${max}${unit}`
      );
    }
  }
  if (videoSettings.layout !== undefined) {
    validateSipVideoLayout(videoSettings.layout, errPrefix);
  }
}

function validateSipVideoLayout(layout, errPrefix) {
  const fail = (what) => {
    throw new Error(`${errPrefix}: videoSettings.layout${what}`);
  };
  if (typeof layout !== 'object' || layout === null) {
    fail(' must be an object');
  }
  const preset = layout.preset;
  if (!Object.prototype.hasOwnProperty.call(SIP_VIDEO_LAYOUT_KEYS, preset)) {
    fail(
      `.preset must be one of ${Object.keys(SIP_VIDEO_LAYOUT_KEYS).join(', ')}`
    );
  }
  const allowedKeys = SIP_VIDEO_LAYOUT_KEYS[preset];
  for (const key of Object.keys(layout)) {
    if (key !== 'preset' && !allowedKeys.includes(key)) {
      fail(`.${key} is not allowed with preset ${preset}`);
    }
  }
  if (layout.maxCamStreams !== undefined) {
    const max = preset === 'sip-portrait' ? 2 : 4;
    const n = layout.maxCamStreams;
    if (!Number.isInteger(n) || n < 1 || n > max) {
      fail(`.maxCamStreams must be an integer between 1 and ${max}`);
    }
  }
  if (
    layout.variant !== undefined &&
    !['vertical', 'inset'].includes(layout.variant)
  ) {
    fail(`.variant must be 'vertical' or 'inset'`);
  }
  // a participant reference: a user id or a session id
  const isParticipant = (v) => typeof v === 'string' && v.length > 0;
  if (preset === 'sip-single') {
    if (!isParticipant(layout.videoParticipant)) {
      fail('.videoParticipant must be a participant user id or session id');
    }
    if (
      layout.audioParticipant !== undefined &&
      !isParticipant(layout.audioParticipant)
    ) {
      fail('.audioParticipant must be a participant user id or session id');
    }
  }
  if (preset === 'sip-portrait') {
    for (const key of ['mainParticipant', 'insetParticipant']) {
      if (layout[key] === undefined) {
        continue;
      }
      if (layout.variant !== 'inset') {
        fail(`.${key} is only allowed with variant 'inset'`);
      }
      if (!isParticipant(layout[key])) {
        fail(`.${key} must be a participant user id or session id`);
      }
    }
    if (layout.insetParticipant !== undefined) {
      if (layout.insetParticipant === layout.mainParticipant) {
        fail('.insetParticipant must differ from mainParticipant');
      }
      if (layout.maxCamStreams === 1) {
        fail('.insetParticipant needs maxCamStreams 2');
      }
    }
  }
  if (layout.participants !== undefined) {
    const participants = layout.participants;
    if (typeof participants !== 'object' || participants === null) {
      fail('.participants must be an object');
    }
    for (const key of Object.keys(participants)) {
      if (key !== 'video' && key !== 'audio') {
        fail(`.participants.${key} is not allowed`);
      }
      const filters = participants[key];
      if (
        !Array.isArray(filters) ||
        filters.length === 0 ||
        filters.some((f) => typeof f !== 'string' || f.length === 0) ||
        new Set(filters).size !== filters.length
      ) {
        fail(
          `.participants.${key} must be a non-empty array of unique strings`
        );
      }
      if (filters.length > SIP_LAYOUT_MAX_PARTICIPANT_REFS) {
        fail(
          `.participants.${key} must have at most ${SIP_LAYOUT_MAX_PARTICIPANT_REFS} entries`
        );
      }
    }
  }
}

function validateDialoutExtension(args) {
  if (args.extension) {
    if (typeof args.extension !== 'string') {
      throw new Error(`Error starting dial out: extension must be a string`);
    }
    if (args.extension.length > 20) {
      throw new Error(
        `Error starting dial out: extension length must be less than or equal to 20`
      );
    }
  }

  if (args.waitBeforeExtensionDialSec) {
    if (typeof args.waitBeforeExtensionDialSec !== 'number') {
      throw new Error(
        `Error starting dial out: waitBeforeExtensionDialSec must be a number`
      );
    }
    if (args.waitBeforeExtensionDialSec > 60) {
      throw new Error(
        `Error starting dial out: waitBeforeExtensionDialSec must be less than or equal to 60`
      );
    }
    if (!args.extension) {
      throw new Error(
        `Error starting dial out: waitBeforeExtensionDialSec requires a phoneNumber and extension`
      );
    }
  }
}

const DIALOUT_CALLER_NAME_MAX_LENGTH = 70;
// " and \ break the quoted From display-name; control chars are header injection
// eslint-disable-next-line no-control-regex
const DIALOUT_CALLER_NAME_INVALID_CHARS = /["\\\x00-\x1f\x7f]/;
// half an emoji (e.g. sliced at 70 UTF-16 units) has no UTF-8 encoding
const DIALOUT_CALLER_NAME_UNPAIRED_SURROGATE = /\p{Surrogate}/u;

function validateDialoutCallerName(callerName, errorPrefix) {
  if (typeof callerName !== 'string') {
    throw new Error(`${errorPrefix}: callerName must be a string`);
  }
  if (!callerName) {
    throw new Error(`${errorPrefix}: callerName must not be empty`);
  }
  if (callerName.length > DIALOUT_CALLER_NAME_MAX_LENGTH) {
    throw new Error(
      `${errorPrefix}: callerName length must be at most ${DIALOUT_CALLER_NAME_MAX_LENGTH}`
    );
  }
  if (DIALOUT_CALLER_NAME_INVALID_CHARS.test(callerName)) {
    throw new Error(
      `${errorPrefix}: callerName must not contain quotes, backslashes or control characters`
    );
  }
  if (DIALOUT_CALLER_NAME_UNPAIRED_SURROGATE.test(callerName)) {
    throw new Error(
      `${errorPrefix}: callerName must not contain unpaired surrogate characters`
    );
  }
}

function initializePreloadCache() {
  return {
    subscribeToTracksAutomatically: true,
    outputDeviceId: null,
    inputSettings: null,
    sendSettings: null,
    videoTrackForNetworkConnectivityTest: null,
    videoTrackForConnectionQualityTest: null,
  };
}

function resetPreloadCache() {
  // don't need to do anything, until we add stuff to the preload
  // cache that should not persist
}

function makeSafeForPostMessage(props, callClientId) {
  const safe = {};
  for (let p in props) {
    if (props[p] instanceof MediaStreamTrack) {
      // note: could store the track in a global variable for accessing
      // on the other side of the postMessage, here, instead of as we
      // currently do in the validate-properties routines, which definitely
      // is a spooky-action-at-a-distance code anti-pattern
      console.warn('MediaStreamTrack found in props or cache.', p);
      safe[p] = DAILY_CUSTOM_TRACK;
    } else if (p === 'dailyConfig') {
      if (props[p].modifyLocalSdpHook) {
        let customCallbacks =
          window._daily.instances[callClientId].customCallbacks || {};
        customCallbacks.modifyLocalSdpHook = props[p].modifyLocalSdpHook;
        window._daily.instances[callClientId].customCallbacks = customCallbacks;
        delete props[p].modifyLocalSdpHook;
      }
      if (props[p].modifyRemoteSdpHook) {
        let customCallbacks =
          window._daily.instances[callClientId].customCallbacks || {};
        customCallbacks.modifyRemoteSdpHook = props[p].modifyRemoteSdpHook;
        window._daily.instances[callClientId].customCallbacks = customCallbacks;
        delete props[p].modifyRemoteSdpHook;
      }
      safe[p] = props[p];
    } else {
      safe[p] = props[p];
    }
  }
  return safe;
}

function methodOnlySupportedAfterJoin(
  callState,
  methodName = 'This daily-js method',
  moreInfo
) {
  if (callState !== DAILY_STATE_JOINED) {
    let msg = `${methodName} only supported after join.`;
    if (moreInfo) {
      msg += ` ${moreInfo}`;
    }
    console.error(msg);
    throw new Error(msg);
  }
}

function _isCallPendingOrOngoing(callState, isPreparingToJoin) {
  return (
    [DAILY_STATE_JOINING, DAILY_STATE_JOINED].includes(callState) ||
    isPreparingToJoin
  );
}

function methodOnlySupportedBeforeJoin(
  callState,
  isPreparingToJoin,
  methodName = 'This daily-js method',
  moreInfo
) {
  if (_isCallPendingOrOngoing(callState, isPreparingToJoin)) {
    let msg = `${methodName} not supported after joining a meeting.`;
    if (moreInfo) {
      msg += ` ${moreInfo}`;
    }
    console.error(msg);
    throw new Error(msg);
  }
}

function methodRequiresInitializedCallMachine(
  callMachineInitialized,
  methodName = 'This daily-js method',
  moreInfo,
  beforeJoinOnly = false
) {
  if (!callMachineInitialized) {
    let msg = beforeJoinOnly
      ? `${methodName} requires preAuth() or startCamera() to initialize call \
state.`
      : `${methodName} requires preAuth(), startCamera(), or join() to \
initialize call state.`;
    if (moreInfo) {
      msg += ` ${moreInfo}`;
    }
    console.error(msg);
    throw new Error(msg);
  }
}

function methodNotSupportedDuringTestCall(
  testingInProgress,
  methodName = 'This daily-js method'
) {
  if (testingInProgress) {
    let msg = `A pre-call quality test is in progress. Please try \
${methodName} again once testing has completed. Use \
stopTestCallQuality() to end it early.`;
    console.error(msg);
    throw new Error(msg);
  }
}

function methodOnlySupportedInCallObject(
  callObjectMode,
  methodName = 'This daily-js method'
) {
  if (!callObjectMode) {
    const msg = `${methodName} is only supported on custom callObject instances`;
    console.error(msg);
    throw new Error(msg);
  }
}

function methodOnlySupportedInPrebuilt(
  callObjectMode,
  methodName = 'This daily-js method'
) {
  if (callObjectMode) {
    const msg = `${methodName} is only supported as part of Daily's Prebuilt`;
    console.error(msg);
    throw new Error(msg);
  }
}

function methodNotSupportedInReactNative() {
  if (isReactNative()) {
    throw new Error(
      'This daily-js method is not currently supported in React Native'
    );
  }
}

function methodOnlySupportedInReactNative() {
  if (!isReactNative()) {
    throw new Error('This daily-js method is only supported in React Native');
  }
}

// updateRawTracksRecording() replaces the whole selection: at least one list
function validateRawTracksRecordingUpdate(participants, instanceId) {
  const fn = 'updateRawTracksRecording()';
  if (
    !participants ||
    typeof participants !== 'object' ||
    Array.isArray(participants)
  ) {
    throw new Error(`${fn}: participants is required`);
  }
  const unknown = Object.keys(participants).find(
    (k) => k !== 'video' && k !== 'audio'
  );
  if (unknown) {
    throw new Error(`${fn}: participants.${unknown} is not supported`);
  }
  if (participants.video === undefined && participants.audio === undefined) {
    throw new Error(`${fn}: participants must include video or audio`);
  }
  for (const kind of ['video', 'audio']) {
    const list = participants[kind];
    if (
      list !== undefined &&
      !(Array.isArray(list) && list.every((e) => typeof e === 'string'))
    ) {
      throw new Error(
        `${fn}: participants.${kind} must be an array of strings`
      );
    }
  }
  if (instanceId !== undefined && typeof instanceId !== 'string') {
    throw new Error(`${fn}: instanceId must be a string`);
  }
}

function validateSessionDataUpdate(data, mergeStrategy) {
  // the SessionDataUpdate constructor validates everything and will
  // throw the errors necessary if things don't check out
  new SessionDataUpdate({ data, mergeStrategy });
  return true;
}

function validateUserData(data) {
  // undefined is considered valid but would fail the checks below
  if (data === undefined) {
    return true;
  }

  let dataStr;
  if (typeof data === 'string') {
    // JSON.stringify adds two characters to the string, so do sizing checks
    // on the raw string.
    dataStr = data;
  } else {
    try {
      dataStr = JSON.stringify(data);

      // check that what goes in is the same coming out :)
      if (!dequal(JSON.parse(dataStr), data)) {
        console.warn(`The userData provided will be modified when serialized.`);
      }
    } catch (e) {
      throw Error(`userData must be serializable to JSON: ${e}`);
    }
  }
  // check the size of the payload
  if (dataStr.length > MAX_USER_DATA_SIZE) {
    throw Error(
      `userData is too large (${dataStr.length} characters). Maximum size suppported is ${MAX_USER_DATA_SIZE}.`
    );
  }
  return true;
}

function validateReceiveSettings(
  receiveSettingsParam,
  { allowAllParticipantsKey }
) {
  const isParticipantIdValid = (participantId) => {
    const disallowedKeys = ['local'];
    if (!allowAllParticipantsKey) disallowedKeys.push('*');
    return participantId && !disallowedKeys.includes(participantId);
  };
  const areVideoReceiveSettingsValid = (videoReceiveSettings) => {
    if (videoReceiveSettings.layer !== undefined) {
      if (
        !(
          (Number.isInteger(videoReceiveSettings.layer) &&
            videoReceiveSettings.layer >= 0) ||
          videoReceiveSettings.layer === 'inherit'
        )
      ) {
        return false;
      }
    }
    return true;
  };
  // NOTE: partial receive settings *are* allowed, in both senses:
  // - only a subset of media types (e.g. only "video")
  // - only a subset of settings per media type (e.g. only "layer")
  const areParticipantReceiveSettingsValid = (receiveSettings) => {
    if (!receiveSettings) return false;
    if (receiveSettings.video) {
      if (!areVideoReceiveSettingsValid(receiveSettings.video)) {
        return false;
      }
    }
    if (receiveSettings.screenVideo) {
      if (!areVideoReceiveSettingsValid(receiveSettings.screenVideo)) {
        return false;
      }
    }
    return true;
  };
  for (const [participantId, receiveSettings] of Object.entries(
    receiveSettingsParam
  )) {
    if (
      !(
        isParticipantIdValid(participantId) &&
        areParticipantReceiveSettingsValid(receiveSettings)
      )
    ) {
      return false;
    }
  }
  return true;
}

function validateInitialReceiveBitrate(initialReceiveBitrate) {
  if (
    initialReceiveBitrate !== undefined &&
    (!Number.isInteger(initialReceiveBitrate) ||
      initialReceiveBitrate < MIN_INITIAL_RECEIVE_BITRATE ||
      initialReceiveBitrate > MAX_INITIAL_RECEIVE_BITRATE)
  ) {
    throw new Error(
      `initialReceiveBitrate must be a whole number of bits per second, between ${MIN_INITIAL_RECEIVE_BITRATE} and ${MAX_INITIAL_RECEIVE_BITRATE}`
    );
  }
}

function validateSendSettings(sendSettings, callObject) {
  try {
    callObject.validateUpdateSendSettings(sendSettings);
    return true;
  } catch (e) {
    console.error('Failed to validate send settings', e);
    return false;
  }
}

function validateInputSettings(inputSettings) {
  if (typeof inputSettings !== 'object') return false;
  for (const [media, settings] of Object.entries(inputSettings)) {
    switch (media) {
      case 'video': {
        if (typeof settings !== 'object') return false;
        for (const [k, v] of Object.entries(settings)) {
          switch (k) {
            case 'processor':
              if (!validateVideoProcessor(v)) return false;
              break;
            case 'settings':
              if (!validateDeviceSettings(v)) return false;
              break;
            default:
              return false;
          }
        }
        break;
      }
      case 'audio': {
        if (typeof settings !== 'object') return false;
        for (const [k, v] of Object.entries(settings)) {
          switch (k) {
            case 'processor':
              if (!validateAudioProcessor(v)) return false;
              break;
            case 'settings':
              if (!validateDeviceSettings(v)) return false;
              break;
            default:
              return false;
          }
        }
        break;
      }
      default:
        return false;
    }
  }
  return true;
}

// Assumes `settings` is otherwise valid (passes `validateInputSettings()`).
function sanitizeInputSettings(settings, dailyConfig, sharedTracks) {
  const unsupportedProcessors = [];
  // Strip the video processor from the settings if it's not supported on the
  // current platform
  if (settings.video && settings.video.processor) {
    if (
      !isVideoProcessingSupported(dailyConfig?.useLegacyVideoProcessor ?? false)
    ) {
      if (settings.video.settings) {
        delete settings.video.processor;
      } else {
        // if the processor was the only setting, delete the whole video object
        delete settings.video;
      }
      unsupportedProcessors.push('video');
    }
  }
  // Strip the audio processor from the settings if it's not supported on the
  // current platform
  if (settings.audio && settings.audio.processor) {
    if (!isAudioProcessingSupported()) {
      if (settings.audio.settings) {
        delete settings.audio.processor;
      } else {
        delete settings.audio;
      }
      unsupportedProcessors.push('audio');
    }
  }
  if (unsupportedProcessors.length > 0) {
    console.error(
      `Ignoring settings for browser- or platform-unsupported input processor(s): ${unsupportedProcessors.join(
        ', '
      )}`
    );
  }
  if (settings.audio && settings.audio.settings) {
    // If a custom track is specified, store it seperately in the sharedTracks
    // and if other settings are specified, possibly remove a pre-existing
    // custom track
    if (settings.audio.settings.customTrack) {
      sharedTracks.audioTrack = settings.audio.settings.customTrack;
      settings.audio.settings = { customTrack: DAILY_CUSTOM_TRACK };
    } else {
      delete sharedTracks.audioTrack;
    }
  }
  if (settings.video && settings.video.settings) {
    // If a custom track is specified, store it seperately in the sharedTracks
    // and if other settings are specified, possibly remove a pre-existing
    // custom track
    if (settings.video.settings.customTrack) {
      sharedTracks.videoTrack = settings.video.settings.customTrack;
      settings.video.settings = { customTrack: DAILY_CUSTOM_TRACK };
    } else {
      delete sharedTracks.videoTrack;
    }
  }
}

function validateAudioProcessor(p) {
  if (isReactNative()) {
    console.warn('Video processing is not yet supported in React Native');
    return false;
  }
  const VALID_PROCESSOR_KEYS = ['type'];
  if (!p) return false;
  if (typeof p !== 'object') return false;
  Object.keys(p)
    .filter((k) => !VALID_PROCESSOR_KEYS.includes(k))
    .forEach((k) => {
      console.warn(`invalid key inputSettings -> audio -> processor : ${k}`);
      delete p[k];
    });
  if (!validateAudioProcessorType(p.type)) return false;

  return true;
}

function validateAudioProcessorType(type) {
  if (typeof type !== 'string') return false;
  if (!Object.values(AUDIO_PROCESSOR_TYPES).includes(type)) {
    console.error('inputSettings audio processor type invalid');
    return false;
  }
  return true;
}

function validateVideoProcessor(p) {
  if (isReactNative()) {
    console.warn('Video processing is not yet supported in React Native');
    return false;
  }
  const VALID_PROCESSOR_KEYS = ['type', 'config'];
  if (!p) return false;
  if (typeof p !== 'object') return false;
  if (!validateVideoProcessorType(p.type)) return false;

  if (p.config) {
    if (typeof p.config !== 'object') return false;
    if (!validateVideoProcessorConfig(p.type, p.config)) return false;
  }
  // scrub invalid keys in processor object
  Object.keys(p)
    .filter((k) => !VALID_PROCESSOR_KEYS.includes(k))
    .forEach((k) => {
      console.warn(`invalid key inputSettings -> video -> processor : ${k}`);
      delete p[k];
    });
  return true;
}

function validateVideoProcessorConfig(type, config) {
  let keys = Object.keys(config);
  if (keys.length === 0) return true;
  const configErrMsg =
    'invalid object in inputSettings -> video -> processor -> config';
  switch (type) {
    case VIDEO_PROCESSOR_TYPES.BGBLUR:
      if (keys.length > 1 || keys[0] !== 'strength') {
        console.error(configErrMsg);
        return false;
      }
      if (
        typeof config.strength !== 'number' ||
        config.strength <= 0 ||
        config.strength > 1 ||
        isNaN(config.strength)
      ) {
        console.error(
          `${configErrMsg}; expected: {0 < strength <= 1}, got: ${config.strength}`
        );
        return false;
      }
      return true;
    case VIDEO_PROCESSOR_TYPES.BGIMAGE:
      if (config.source !== undefined) {
        if (!validateAndTagBgImageSource(config)) return false;
      }
      return true;
    default:
      return true;
  }
}

function validateAndTagBgImageSource(config) {
  if (config.source === 'default') {
    config.type = 'default';
    return true;
  }
  if (config.source instanceof ArrayBuffer) {
    return true;
  }
  if (validateHttpUrl(config.source)) {
    config.type = 'url';
    if (!validateBgImageFileType(config.source)) {
      console.error(
        `invalid image type; supported types: [${DAILY_SUPPORTED_BG_IMG_TYPES.join(
          ', '
        )}]`
      );
      return false;
    }
    return true;
  }
  if (validateImageSelection(config.source)) {
    config.type = 'daily-preselect';
    return true;
  } else {
    console.error(
      `invalid image selection; must be an int, > 0, <= ${DAILY_PRESELECTED_BG_IMAGE_URLS_LENGTH}`
    );
    return false;
  }
}

function validateBgImageFileType(url) {
  // ignore query params
  const parsedUrl = new URL(url);
  const pathName = parsedUrl.pathname;

  if (parsedUrl.protocol === 'data:') {
    try {
      const blobContentType = pathName.substring(
        pathName.indexOf(':') + 1,
        pathName.indexOf(';')
      );
      const blobExtension = blobContentType.split('/')[1];
      return DAILY_SUPPORTED_BG_IMG_TYPES.includes(blobExtension);
    } catch (e) {
      console.error('failed to deduce blob content type', e);
      return false;
    }
  }

  const urlFileType = pathName.split('.').at(-1).toLowerCase().trim();
  return DAILY_SUPPORTED_BG_IMG_TYPES.includes(urlFileType);
}

function validateImageSelection(selectImg) {
  let imgNum = Number(selectImg);
  if (isNaN(imgNum)) return false;
  if (!Number.isInteger(imgNum)) return false;
  if (imgNum <= 0) return false;
  if (imgNum > DAILY_PRESELECTED_BG_IMAGE_URLS_LENGTH) return false;
  return true;
}

function validateVideoProcessorType(type) {
  if (typeof type !== 'string') return false;
  if (!Object.values(VIDEO_PROCESSOR_TYPES).includes(type)) {
    console.error('inputSettings video processor type invalid');
    return false;
  }
  return true;
}

function validateDeviceSettings(deviceSettings) {
  if (typeof deviceSettings !== 'object') {
    return false;
  }
  if (
    deviceSettings.customTrack &&
    !(deviceSettings.customTrack instanceof MediaStreamTrack)
  ) {
    return false;
  }
  return true;
}

function inputSettingsValidationHelpMsg() {
  let videoProcessorOpts = Object.values(VIDEO_PROCESSOR_TYPES).join(' | ');
  let audioProcessorOpts = Object.values(AUDIO_PROCESSOR_TYPES).join(' | ');
  return `inputSettings must be of the form: { video?: { processor?: { type: [ ${videoProcessorOpts} ], config?: {} } }, audio?: { processor: {type: [ ${audioProcessorOpts} ] } } }`;
}

function receiveSettingsValidationHelpMsg({ allowAllParticipantsKey }) {
  return (
    `receiveSettings must be of the form { [<remote participant id> | ${DAILY_RECEIVE_SETTINGS_BASE_KEY}${
      allowAllParticipantsKey
        ? ` | "${DAILY_RECEIVE_SETTINGS_ALL_PARTICIPANTS_KEY}"`
        : ''
    }]: ` +
    '{ ' +
    '[video: [{ layer: [<non-negative integer> | "inherit"] } | "inherit"]], ' +
    '[screenVideo: [{ layer: [<non-negative integer> | "inherit"] } | "inherit"]] ' +
    '}}}'
  );
}

function customIntegrationsValidationHelpMsg() {
  return `customIntegrations should be an object of type ${JSON.stringify(
    customIntegrationsType
  )}.`;
}

function validateCustomTrayButtons(btns) {
  if ((btns && typeof btns !== 'object') || Array.isArray(btns)) {
    console.error(
      `customTrayButtons should be an Object of the type ${JSON.stringify(
        customTrayButtonsType
      )}.`
    );
    return false;
  }

  if (btns) {
    for (const [btnsKey] of Object.entries(btns)) {
      for (const [btnKey, btnValue] of Object.entries(btns[btnsKey])) {
        const expectedKey = customTrayButtonsType.id[btnKey];
        if (!expectedKey) {
          console.error(`customTrayButton does not support key ${btnKey}`);
          return false;
        }
        switch (btnKey) {
          case 'iconPath':
          case 'iconPathDarkMode':
            if (!validateHttpUrl(btnValue)) {
              console.error(`customTrayButton ${btnKey} should be a url.`);
              return false;
            }
            break;
          case 'visualState':
            if (!['default', 'sidebar-open', 'active'].includes(btnValue)) {
              console.error(
                `customTrayButton ${btnKey} should be ${expectedKey}. Got: ${btnValue}`
              );
              return false;
            }
            break;
          default:
            if (typeof btnValue !== expectedKey) {
              console.error(
                `customTrayButton ${btnKey} should be a ${expectedKey}.`
              );
              return false;
            }
        }
      }
    }
  }

  return true;
}

function validateCustomIntegrations(integrations) {
  if (
    !integrations ||
    (integrations && typeof integrations !== 'object') ||
    Array.isArray(integrations)
  ) {
    console.error(customIntegrationsValidationHelpMsg());
    return false;
  }

  const keyShouldBeType = (key) =>
    `${key} should be ${customIntegrationsType.id[key]}`;
  const logError = (id, msg) =>
    console.error(`customIntegration ${id}: ${msg}`);

  for (const [key] of Object.entries(integrations)) {
    if (!('label' in integrations[key])) {
      logError(key, 'label is required');
      return false;
    }
    if (!('location' in integrations[key])) {
      logError(key, 'location is required');
      return false;
    }
    if (!('src' in integrations[key]) && !('srcdoc' in integrations[key])) {
      logError(key, 'src or srcdoc is required');
      return false;
    }
    for (const [iKey, iValue] of Object.entries(integrations[key])) {
      switch (iKey) {
        case 'allow':
        case 'csp':
        case 'name':
        case 'referrerPolicy':
        case 'sandbox':
          if (typeof iValue !== 'string') {
            logError(key, keyShouldBeType(iKey));
            return false;
          }
          break;
        case 'iconURL':
          if (!validateHttpUrl(iValue)) {
            logError(key, `${iKey} should be a url`);
            return false;
          }
          break;
        case 'src':
          if ('srcdoc' in integrations[key]) {
            logError(key, `cannot have both src and srcdoc`);
            return false;
          }
          // Prebuilt drops integrations whose src is not http(s), so reject
          // them here where the caller can see the error.
          if (
            typeof iValue !== 'string' ||
            !/^https?:\/\//i.test(iValue) ||
            !validateHttpUrl(iValue)
          ) {
            logError(key, `src "${iValue}" must be an http(s) URL`);
            return false;
          }
          break;
        case 'srcdoc':
          if ('src' in integrations[key]) {
            logError(key, `cannot have both src and srcdoc`);
            return false;
          }
          if (typeof iValue !== 'string') {
            logError(key, keyShouldBeType(iKey));
            return false;
          }
          break;
        case 'location':
          if (!['main', 'sidebar'].includes(iValue)) {
            logError(key, keyShouldBeType(iKey));
            return false;
          }
          break;
        case 'controlledBy':
          if (
            iValue !== '*' &&
            iValue !== 'owners' &&
            (!Array.isArray(iValue) ||
              iValue.some((s) => typeof s !== 'string'))
          ) {
            logError(key, keyShouldBeType(iKey));
            return false;
          }
          break;
        case 'shared':
          if (
            (!Array.isArray(iValue) ||
              iValue.some((s) => typeof s !== 'string')) &&
            iValue !== 'owners' &&
            typeof iValue !== 'boolean'
          ) {
            logError(key, keyShouldBeType(iKey));
            return false;
          }
          break;
        default: {
          const expectedKey = customIntegrationsType.id[iKey];
          if (!expectedKey) {
            console.error(`customIntegration does not support key ${iKey}`);
            return false;
          }
          break;
        }
      }
    }
  }

  return true;
}

function validateReactNativeConfig(config) {
  return validateConfigPropType(config, reactNativeConfigType);
}

function validateConfigPropType(prop, propType) {
  if (propType === undefined) {
    return false;
  }
  switch (typeof propType) {
    case 'string':
      return typeof prop === propType;
    case 'object':
      if (typeof prop !== 'object') {
        return false;
      }
      for (const key in prop) {
        if (!validateConfigPropType(prop[key], propType[key])) {
          return false;
        }
      }
      return true;
    default:
      // console.error(
      //   "Internal programming error: we've defined our config prop types wrong"
      // );
      return false;
  }
}

function validateSipCallTransfer(
  { sessionId, toEndPoint, callerId, callerName, useSipRefer, sipHeaders },
  methodName
) {
  if (!(sessionId && toEndPoint)) {
    throw new Error(`${methodName}() requires a sessionId and toEndPoint`);
  }
  if (typeof sessionId !== 'string' || typeof toEndPoint !== 'string') {
    throw new Error(
      `Invalid paramater: sessionId and toEndPoint must be of type string`
    );
  }

  if (useSipRefer && !toEndPoint.startsWith('sip:')) {
    throw new Error(`"toEndPoint" must be a "sip" address`);
  }

  if (!(toEndPoint.startsWith('sip:') || toEndPoint.startsWith('+'))) {
    throw new Error(
      `toEndPoint: ${toEndPoint} must starts with either "sip:" or "+"`
    );
  }

  if (callerId && typeof callerId !== 'string') {
    throw new Error(`callerId must be of type string`);
  }

  if (callerId && !toEndPoint.startsWith('+')) {
    throw new Error(
      `callerId is only valid when transferring to a PSTN number`
    );
  }

  if (callerName !== undefined) {
    validateDialoutCallerName(callerName, `${methodName}()`);
    if (!toEndPoint.startsWith('sip:')) {
      throw new Error(
        `callerName is only valid when transferring to a SIP endpoint`
      );
    }
    if (useSipRefer) {
      throw new Error(`callerName is not supported with sipRefer`);
    }
  }

  if (sipHeaders !== undefined) {
    validateSipHeadersShape(sipHeaders, methodName);
    if (!toEndPoint.startsWith('sip:')) {
      throw new Error(
        `sipHeaders is only valid when transferring to a SIP endpoint`
      );
    }
    if (toEndPoint.includes('?') && Object.keys(sipHeaders).length > 0) {
      throw new Error(
        `${methodName}(): SIP headers were given in both toEndPoint and sipHeaders: put them all in sipHeaders`
      );
    }
  }
}

// header names and values are checked by the server
function validateSipHeadersShape(sipHeaders, methodName) {
  if (
    sipHeaders === null ||
    typeof sipHeaders !== 'object' ||
    Array.isArray(sipHeaders) ||
    !Object.values(sipHeaders).every((v) => typeof v === 'string')
  ) {
    throw new Error(
      `${methodName}(): sipHeaders must be an object of header names to string values`
    );
  }
}

function validateStopDialOut({ sipHeaders } = {}) {
  if (sipHeaders !== undefined) {
    validateSipHeadersShape(sipHeaders, 'stopDialOut');
  }
}

function validateStopDialIn({ sessionId, scope, sipHeaders } = {}) {
  if (typeof sessionId !== 'string' || !sessionId) {
    throw new Error(`stopDialIn() requires a sessionId string`);
  }
  if (
    scope !== undefined &&
    scope !== STOP_DIALIN_SCOPE_CALL &&
    scope !== STOP_DIALIN_SCOPE_ENDPOINT
  ) {
    throw new Error(
      `stopDialIn(): scope must be '${STOP_DIALIN_SCOPE_CALL}' or '${STOP_DIALIN_SCOPE_ENDPOINT}'`
    );
  }
  if (sipHeaders !== undefined) {
    validateSipHeadersShape(sipHeaders, 'stopDialIn');
  }
}

function validateSendDTMF({ sessionId, tones, method, digitDurationMs }) {
  if (!(sessionId && tones)) {
    throw new Error(`sessionId and tones are mandatory parameter`);
  }
  if (typeof sessionId !== 'string' || typeof tones !== 'string') {
    throw new Error(`sessionId and tones should be of string type`);
  }
  if (tones.length > 20) {
    throw new Error(`tones string must be upto 20 characters`);
  }
  let dtmfPattern = /[^0-9A-D*#]/g;
  let invalidTone = tones.match(dtmfPattern);
  if (invalidTone && invalidTone[0]) {
    throw new Error(`${invalidTone[0]} is not valid DTMF tone`);
  }
  if (method && !['sip-info', 'telephone-event', 'auto'].includes(method)) {
    throw new Error(
      `method must be one of 'sip-info', 'telephone-event', or 'auto'`
    );
  }
  if (digitDurationMs !== undefined) {
    if (typeof digitDurationMs !== 'number') {
      throw new Error(`digitDurationMs must be a number`);
    }
    if (
      !Number.isFinite(digitDurationMs) ||
      !Number.isInteger(digitDurationMs)
    ) {
      throw new Error(`digitDurationMs must be a finite integer number`);
    }
    if (digitDurationMs < 50 || digitDurationMs > 2000) {
      throw new Error(`digitDurationMs must be between 50ms and 2000ms`);
    }
  }
}

function remoteMediaPlayerStartValidationHelpMsg() {
  return `startRemoteMediaPlayer arguments must be of the form:
  { url: "playback url",
  settings?:
  {state: "play"|"pause", simulcastEncodings?: [{}] } }`;
}

function remoteMediaPlayerUpdateValidationHelpMsg() {
  return `updateRemoteMediaPlayer arguments must be of the form:
  session_id: "participant session",
  { settings?: {state: "play"|"pause"} }`;
}

function validateRemotePlayerUrl(url) {
  // TODO: add protocol check as well http://, https://. file://..
  if (typeof url !== 'string') {
    throw new Error(`url parameter must be "string" type`);
  }
}

function validateRemotePlayerSettings(playerSettings) {
  if (typeof playerSettings !== 'object') {
    throw new Error(`RemoteMediaPlayerSettings: must be "object" type`);
  }

  if (playerSettings.state) {
    if (
      !Object.values(DAILY_JS_REMOTE_MEDIA_PLAYER_SETTING).includes(
        playerSettings.state
      )
    ) {
      throw new Error(
        `Invalid value for RemoteMediaPlayerSettings.state, valid values are: ` +
          JSON.stringify(DAILY_JS_REMOTE_MEDIA_PLAYER_SETTING)
      );
    }
  }

  if (playerSettings.volume) {
    if (typeof playerSettings.volume !== 'number') {
      throw new Error(
        `RemoteMediaPlayerSettings.volume: must be "number" type`
      );
    }
    if (playerSettings.volume < 0 || playerSettings.volume > 2) {
      throw new Error(
        `RemoteMediaPlayerSettings.volume: must be between 0.0 - 2.0`
      );
    }
  }
}

function isValueInRange(val, min, max) {
  if (typeof val !== 'number' || val < min || val > max) {
    return false;
  }
  return true;
}

function validateRemotePlayerEncodingSettings(playerSettings) {
  for (let prop in playerSettings) {
    if (!startRmpSettingsValidKeys.includes(prop)) {
      throw new Error(
        `Invalid key ${prop}, valid keys are: ${startRmpSettingsValidKeys}`
      );
    }
  }
  // validate simulcastEncodings
  if (playerSettings.simulcastEncodings) {
    this.validateSimulcastEncodings(
      playerSettings.simulcastEncodings,
      rmpSimulcastEncodingsValidRanges,
      true
    );
  }
}

function buildIframeErrorPage(title, message) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  html { font-size: 12px; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #1f2d3d;
    color: #fff;
    font-family: GraphikRegular, "Helvetica Neue", Helvetica, Arial, sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100vh;
  }
  .card {
    background: #121a24;
    border: 1px solid #2b3f56;
    border-radius: 4px;
    padding: 32px 40px;
    width: 100%;
    max-width: 65ch;
    text-align: center;
  }
  h1 { color: #f63135; font-size: 1.333rem; font-weight: 600; margin-bottom: 12px; }
  p { font-size: 1rem; line-height: 1.5; color: rgba(255,255,255,0.9); }
</style>
</head>
<body>
<div class="card"><h1>${title}</h1><p>${message}</p></div>
</body>
</html>`;
}

function maybeStripDataFromMeetingSessionState(
  meetingSessionState,
  callObjectMode
) {
  if (meetingSessionState && !callObjectMode) {
    delete meetingSessionState.data;
  }
  return meetingSessionState;
}
