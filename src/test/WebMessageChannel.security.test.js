/**
 * SECURITY REGRESSION TEST: forged call-machine messages from another window.
 *
 * The call machine's listener for daily-js messages used to accept any
 * correctly shaped message from any window (a missing callClientId counts as
 * a match). A page that opened a Daily room as a popup could therefore drive
 * the room's call machine directly via postMessage. daily-js always runs in
 * the same window as its call machine, so only messages from that window are
 * valid.
 */
import WebMessageChannel from '../shared-with-pluot-core/script-message-channels/WebMessageChannel';
import { IFRAME_MESSAGE_MARKER } from '../shared-with-pluot-core/CommonIncludes';

const dailyJsMsg = {
  what: IFRAME_MESSAGE_MARKER,
  from: 'module',
  action: 'daily-method-start-recording',
};

const post = (source) =>
  window.dispatchEvent(
    new MessageEvent('message', { data: { ...dailyJsMsg }, source })
  );

const makeOtherWindow = () => {
  const iframe = document.createElement('iframe');
  document.body.appendChild(iframe);
  return iframe.contentWindow;
};

describe('WebMessageChannel.addListenerForMessagesFromDailyJs sender validation', () => {
  let channel;
  let listener;

  beforeEach(() => {
    channel = new WebMessageChannel();
    listener = jest.fn();
    channel.addListenerForMessagesFromDailyJs(listener, 'call-client-id');
  });

  afterEach(() => {
    channel.removeListener(listener);
    document.body.innerHTML = '';
  });

  it('accepts messages posted from its own window', () => {
    post(window);

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('rejects messages from another window, such as a popup opener', () => {
    post(makeOtherWindow());

    expect(listener).not.toHaveBeenCalled();
  });

  it('rejects messages with no source window', () => {
    post(null);

    expect(listener).not.toHaveBeenCalled();
  });

  it("still accepts Prebuilt's forwarded driver messages", () => {
    // jsdom's postMessage leaves `source` null; a browser sets it to the
    // posting window. Emulate that so the real forward path is exercised.
    jest
      .spyOn(window, 'postMessage')
      .mockImplementation((data) =>
        window.dispatchEvent(
          new MessageEvent('message', { data, source: window })
        )
      );

    channel.forwardPackagedMessageToCallMachine(
      { ...dailyJsMsg },
      undefined,
      'call-client-id'
    );

    expect(listener).toHaveBeenCalledTimes(1);
    window.postMessage.mockRestore();
  });
});
