package work.arsnotria.taskflow.request;

import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;

import work.arsnotria.taskflow.NodeBase;
import work.arsnotria.taskflow.NodeIO;
import work.arsnotria.taskflow.RootNode;

public class NodeEditRequest extends BaseRequest {
	
	@JsonProperty("id")
	protected int targetNodeId;
	
	@JsonProperty("title")
	private String newtitle;
	
	@JsonProperty("startDate")
	@JsonFormat(pattern = "yyyy/MM/dd HH:mm", timezone = "Asia/Tokyo")
	private Date newstartdate;
	
	@JsonProperty("endDate")
	@JsonFormat(pattern = "yyyy/MM/dd HH:mm", timezone = "Asia/Tokyo")
	private Date newenddate;
	
	@JsonProperty("explaination")
	private String newexplain;
	
	@JsonProperty("datetype")
	private String newdatetype;
	
	@JsonProperty("finished")
	private boolean newfinished;
	
	@JsonProperty("planning")
	private boolean newplanning;

	@Override
	public Object response() {
		RootNode root = NodeIO.readNode();
		root.stream().filter(t -> t.getNodeId() == targetNodeId).forEach(t -> change(t));
		NodeIO.writeNode(root);
		return true;
	}
	
	protected void change(NodeBase t) {
		t.setTitle(newtitle);
		t.setStartDate(newstartdate);
		t.setEndDate(newenddate);
		t.setDateType(newdatetype == "deadline" ? NodeBase.DATE_DEADLINE : NodeBase.DATE_SCHEDULE);
		t.setExplanation(newexplain);
		t.setFinished(newfinished);
		t.setPlanning(newplanning);
	}

}
