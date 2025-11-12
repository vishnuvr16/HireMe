import React,{useState,useEffect} from "react";

const EmailModal = ({ isOpen, onClose, recipients }) => {
  const [emailSubject, setEmailSubject] = useState("");
  const [emailContent, setEmailContent] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [sending, setSending] = useState(false);
  const [response, setResponse] = useState(null);

  const contentRef = React.useRef(null);

  // Load template
  const loadTemplate = (templateId) => {
    if (!templateId) {
      setEmailSubject("");
      setEmailContent("");
      return;
    }

    const template = mockTemplates.find((t) => t.id === templateId);
    if (template) {
      setEmailSubject(template.subject);
      setEmailContent(template.content);
    }
  };

  // Execute command for rich text editor
  const execCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    if (contentRef.current) {
      contentRef.current.focus();
    }
  };

  // Insert placeholder
  const insertPlaceholder = (placeholder) => {
    const span = document.createElement("span");
    span.className = "placeholder-tag";
    span.textContent = placeholder;

    if (contentRef.current) {
      contentRef.current.focus();
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(span);

        // Move cursor after the inserted placeholder
        range.setStartAfter(span);
        range.setEndAfter(span);
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        contentRef.current.appendChild(span);
      }
    }
  };

  // Send email
  const sendEmail = (isScheduled) => {
    if (!emailSubject || !emailContent) {
      setResponse({
        success: false,
        message: "Please fill in all required fields",
      });
      return;
    }

    if (isScheduled && !scheduleDate) {
      setResponse({
        success: false,
        message: "Please select a date and time to schedule the email",
      });
      return;
    }

    setSending(true);
    setResponse(null);

    // Simulate API call
    setTimeout(() => {
      setSending(false);
      setResponse({
        success: true,
        message: isScheduled
          ? `Email scheduled successfully for ${scheduleDate}`
          : `Successfully sent ${recipients.length} emails`,
      });

      // Close modal after success
      if (!isScheduled) {
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    }, 1500);
  };

  // Save template
  const saveTemplate = () => {
    // In a real app, this would save the template to the database
    alert("Template saved successfully!");
  };

  // Remove recipient
  const removeRecipient = (id) => {
    // In a real app, this would remove the recipient from the list
    // For now, we'll just close the modal if no recipients left
    if (recipients.length <= 1) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold">Send Email</h2>
          <button 
            className="text-gray-500 hover:text-gray-700"
            onClick={onClose}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <div className="p-4">
          {/* Recipients */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Recipients ({recipients.length})</label>
            <div className="border rounded-md p-2 max-h-32 overflow-y-auto">
              {recipients.map((recipient) => (
                <div key={recipient.id} className="flex justify-between items-center p-1 bg-gray-50 rounded mb-1">
                  <span>
                    {recipient.name} ({recipient.email})
                  </span>
                  <button onClick={() => removeRecipient(recipient.id)} className="text-gray-500 hover:text-red-500">
                    &times;
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Email Template */}
          <div className="mb-4">
            <label htmlFor="emailTemplate" className="block text-sm font-medium text-gray-700 mb-1">Email Template</label>
            <div className="flex gap-2">
              <select
                id="emailTemplate"
                value={selectedTemplate}
                onChange={(e) => {
                  setSelectedTemplate(e.target.value);
                  loadTemplate(e.target.value);
                }}
                className="flex-1 p-2 border rounded-md"
              >
                <option value="">Select Template</option>
                {mockTemplates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
              <button 
                onClick={saveTemplate}
                className="px-3 py-1 border rounded-md text-sm hover:bg-gray-50"
              >
                Save as Template
              </button>
            </div>
          </div>

          {/* Email Subject */}
          <div className="mb-4">
            <label htmlFor="emailSubject" className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <input
              id="emailSubject"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              placeholder="Email subject"
              className="w-full p-2 border rounded-md"
            />
          </div>

          {/* WYSIWYG Editor */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <div className="border rounded-md overflow-hidden">
              <div className="bg-gray-50 p-2 border-b flex flex-wrap gap-2">
                <button type="button" className="p-1 hover:bg-gray-200 rounded" onClick={() => execCommand("bold")}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
                <button type="button" className="p-1 hover:bg-gray-200 rounded" onClick={() => execCommand("italic")}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
                    <path d="M2 13.692V16a2 2 0 002 2h12a2 2 0 002-2v-2.308A24.974 24.974 0 0110 15c-2.796 0-5.487-.46-8-1.308z" />
                  </svg>
                </button>
                <button type="button" className="p-1 hover:bg-gray-200 rounded" onClick={() => execCommand("underline")}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="p-1 hover:bg-gray-200 rounded"
                  onClick={() => {
                    const url = prompt("Enter the link URL:");
                    if (url) execCommand("createLink", url);
                  }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                  </svg>
                </button>

                <div className="border-l h-6 mx-1"></div>

                <button type="button" className="p-1 hover:bg-gray-200 rounded" onClick={() => insertPlaceholder("{name}")}>
                  {"{name}"}
                </button>
                <button type="button" className="p-1 hover:bg-gray-200 rounded" onClick={() => insertPlaceholder("{score}")}>
                  {"{score}"}
                </button>
                <button type="button" className="p-1 hover:bg-gray-200 rounded" onClick={() => insertPlaceholder("{total}")}>
                  {"{total}"}
                </button>
                <button type="button" className="p-1 hover:bg-gray-200 rounded" onClick={() => insertPlaceholder("{field}")}>
                  {"{field}"}
                </button>
                <button type="button" className="p-1 hover:bg-gray-200 rounded" onClick={() => insertPlaceholder("{difficulty}")}>
                  {"{difficulty}"}
                </button>
              </div>

              <div
                ref={contentRef}
                className="p-3 min-h-[200px]"
                contentEditable
                dangerouslySetInnerHTML={{ __html: emailContent }}
                onInput={(e) => setEmailContent(e.currentTarget.innerHTML)}
              />
            </div>
          </div>

          {/* Schedule Option */}
          <div className="mb-4 flex items-center gap-2">
            <button
              onClick={() => setShowSchedule(!showSchedule)}
              className="px-3 py-1 border rounded-md text-sm flex items-center gap-1 hover:bg-gray-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
              {showSchedule ? "Hide Schedule" : "Schedule Email"}
            </button>

            {showSchedule && (
              <div className="flex-1">
                <input 
                  type="datetime-local" 
                  value={scheduleDate} 
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="w-full p-2 border rounded-md"
                />
              </div>
            )}
          </div>

          {/* Response Message */}
          {response && (
            <div
              className={`p-3 mb-4 rounded-md ${response.success ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
            >
              {response.message}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <button 
              onClick={onClose}
              className="px-4 py-2 border rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>

            {showSchedule ? (
              <button 
                onClick={() => sendEmail(true)} 
                disabled={sending}
                className={`px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 ${sending ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {sending ? "Scheduling..." : "Schedule Email"}
              </button>
            ) : (
              <button 
                onClick={() => sendEmail(false)} 
                disabled={sending}
                className={`px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 ${sending ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {sending ? "Sending..." : "Send Now"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailModal;